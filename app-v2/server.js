require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { Pool } = require("pg");
const fs = require("fs");
const path = require("path");

const app = express();
const port = process.env.PORT || 3000;
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL && !process.env.DATABASE_URL.includes("localhost")
    ? { rejectUnauthorized: false } : false
});
app.use(cors({ origin: process.env.ALLOWED_ORIGIN || true }));
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

async function initDb() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL não configurada");
  await pool.query(fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8"));
}
function tokenFor(user) {
  return jwt.sign({ businessId: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: "7d" });
}
function auth(req, res, next) {
  const raw = req.headers.authorization || "";
  try {
    const token = raw.startsWith("Bearer ") ? raw.slice(7) : "";
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Sessão expirada. Entre novamente." });
  }
}
const asyncRoute = fn => (req,res,next) => Promise.resolve(fn(req,res,next)).catch(next);

app.get("/api/health", asyncRoute(async (_req,res) => {
  await pool.query("SELECT 1");
  res.json({ ok:true, app:"Meu Sócio", database:"connected" });
}));

app.post("/api/auth/register", asyncRoute(async (req,res) => {
  const { businessName, ownerName, email, password } = req.body || {};
  if (!businessName || !ownerName || !email || !password || String(password).length < 8)
    return res.status(400).json({ error:"Informe o nome do negócio, responsável, e-mail e senha com pelo menos 8 caracteres." });
  const hash = await bcrypt.hash(String(password), 12);
  try {
    const { rows } = await pool.query(
      "INSERT INTO businesses(name,owner_name,email,password_hash) VALUES($1,$2,LOWER($3),$4) RETURNING id,name,owner_name,email",
      [String(businessName).trim(),String(ownerName).trim(),String(email).trim(),hash]
    );
    const user = rows[0];
    res.status(201).json({ token:tokenFor(user), user });
  } catch (e) {
    if (e.code === "23505") return res.status(409).json({ error:"Este e-mail já está cadastrado." });
    throw e;
  }
}));

app.post("/api/auth/login", asyncRoute(async (req,res) => {
  const { email, password } = req.body || {};
  const { rows } = await pool.query("SELECT id,name,owner_name,email,password_hash FROM businesses WHERE email=LOWER($1)",[String(email || "").trim()]);
  if (!rows[0] || !await bcrypt.compare(String(password || ""), rows[0].password_hash))
    return res.status(401).json({ error:"E-mail ou senha inválidos." });
  const { password_hash, ...user } = rows[0];
  res.json({ token:tokenFor(user), user });
}));
app.get("/api/me",auth,asyncRoute(async(req,res)=>{
  const {rows}=await pool.query("SELECT id,name,owner_name,email FROM businesses WHERE id=$1",[req.user.businessId]);
  if(!rows[0]) return res.status(404).json({error:"Conta não encontrada."});
  res.json({user:rows[0]});
}));

app.get("/api/services",auth,asyncRoute(async(req,res)=>{
  const {rows}=await pool.query("SELECT id,name,duration_minutes,price_cents,active FROM services WHERE business_id=$1 ORDER BY name",[req.user.businessId]);
  res.json({services:rows});
}));
app.post("/api/services",auth,asyncRoute(async(req,res)=>{
  const {name,durationMinutes=30,priceCents=0}=req.body||{};
  if(!name || !Number.isInteger(Number(durationMinutes)) || Number(durationMinutes)<5 || Number(priceCents)<0)
    return res.status(400).json({error:"Confira nome, duração e preço do serviço."});
  const {rows}=await pool.query(
    "INSERT INTO services(business_id,name,duration_minutes,price_cents) VALUES($1,$2,$3,$4) RETURNING id,name,duration_minutes,price_cents,active",
    [req.user.businessId,String(name).trim(),Number(durationMinutes),Math.round(Number(priceCents))]
  );
  res.status(201).json({service:rows[0]});
}));

app.get("/api/bookings",auth,asyncRoute(async(req,res)=>{
  const {rows}=await pool.query(
    "SELECT id,client_name,client_phone,service_name,starts_at,duration_minutes,price_cents,status,notes FROM bookings WHERE business_id=$1 ORDER BY starts_at DESC LIMIT 200",
    [req.user.businessId]
  );
  res.json({bookings:rows});
}));
app.post("/api/bookings",auth,asyncRoute(async(req,res)=>{
  const {clientName,clientPhone,serviceId,startsAt,notes=""}=req.body||{};
  if(!clientName || !clientPhone || !startsAt) return res.status(400).json({error:"Preencha cliente, telefone e data/hora."});
  const start=new Date(startsAt);
  if(Number.isNaN(start.getTime()) || start.getTime()<Date.now()-60000) return res.status(400).json({error:"Escolha uma data e horário futuros."});
  const b=req.user.businessId;
  let service=null;
  if(serviceId){
    const q=await pool.query("SELECT id,name,duration_minutes,price_cents FROM services WHERE id=$1 AND business_id=$2 AND active=TRUE",[serviceId,b]);
    service=q.rows[0];
    if(!service) return res.status(400).json({error:"Serviço não encontrado."});
  }
  const duration=service?.duration_minutes||30;
  const overlap=await pool.query(
    "SELECT 1 FROM bookings WHERE business_id=$1 AND status IN ('pending','confirmed') AND starts_at < $3::timestamptz + ($4::int * interval '1 minute') AND starts_at + (duration_minutes * interval '1 minute') > $3::timestamptz LIMIT 1",
    [b,serviceId||null,start.toISOString(),duration]
  );
  if(overlap.rowCount) return res.status(409).json({error:"Já existe um agendamento nesse horário. Escolha outro horário."});
  const client=await pool.query(
    "INSERT INTO clients(business_id,name,phone) VALUES($1,$2,$3) ON CONFLICT(business_id,phone) DO UPDATE SET name=EXCLUDED.name RETURNING id",
    [b,String(clientName).trim(),String(clientPhone).trim()]
  );
  const {rows}=await pool.query(
    "INSERT INTO bookings(business_id,service_id,client_id,client_name,client_phone,service_name,starts_at,duration_minutes,price_cents,notes) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id,client_name,client_phone,service_name,starts_at,duration_minutes,price_cents,status,notes",
    [b,service?.id||null,client.rows[0].id,String(clientName).trim(),String(clientPhone).trim(),service?.name||"Atendimento",start.toISOString(),duration,service?.price_cents||0,String(notes).trim()]
  );
  res.status(201).json({booking:rows[0]});
}));
app.patch("/api/bookings/:id/status",auth,asyncRoute(async(req,res)=>{
  const allowed=["pending","confirmed","completed","cancelled"];
  if(!allowed.includes(req.body.status)) return res.status(400).json({error:"Status inválido."});
  const {rows}=await pool.query("UPDATE bookings SET status=$1 WHERE id=$2 AND business_id=$3 RETURNING id,status",[req.body.status,req.params.id,req.user.businessId]);
  if(!rows[0]) return res.status(404).json({error:"Agendamento não encontrado."});
  res.json({booking:rows[0]});
}));
app.get("/api/dashboard",auth,asyncRoute(async(req,res)=>{
  const b=req.user.businessId;
  const [today,counts,services]=await Promise.all([
    pool.query("SELECT COUNT(*)::int AS total, COALESCE(SUM(price_cents),0)::int AS revenue FROM bookings WHERE business_id=$1 AND starts_at::date=CURRENT_DATE AND status <> 'cancelled'",[b]),
    pool.query("SELECT COUNT(*) FILTER(WHERE status IN ('pending','confirmed'))::int AS upcoming, COUNT(*) FILTER(WHERE status='completed')::int AS completed, COUNT(DISTINCT client_id)::int AS clients FROM bookings WHERE business_id=$1",[b]),
    pool.query("SELECT COUNT(*)::int AS total FROM services WHERE business_id=$1 AND active=TRUE",[b])
  ]);
  res.json({today:today.rows[0],counts:counts.rows[0],services:services.rows[0]});
}));
app.use("/api",(_req,res)=>res.status(404).json({error:"Rota não encontrada."}));
app.use((err,_req,res,_next)=>{console.error(err);res.status(500).json({error:"Erro interno. Tente novamente."});});
app.get("*",(_req,res)=>res.sendFile(path.join(__dirname,"public","index.html")));

initDb().then(()=>app.listen(port,()=>console.log("Meu Sócio online na porta",port))).catch(err=>{console.error("Falha ao iniciar:",err);process.exit(1);});
