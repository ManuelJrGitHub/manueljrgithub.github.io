export default async function handler(req,res){
 res.setHeader("Access-Control-Allow-Origin","https://manueljrgithub.github.io");
 res.setHeader("Access-Control-Allow-Headers","Content-Type");
 if(req.method==="OPTIONS")return res.status(200).end();
 const mensaje=(req.body&&req.body.mensaje)||"hola";
 const r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent",{
  method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":process.env.GEMINI_KEY},
  body:JSON.stringify({contents:[{parts:[{text:"Eres Juan Alejandro, hermano de Jose, en su casa. Responde corto, alegre, en español mexicano. Jose dice: "+mensaje}]}]})});
 const d=await r.json();
 const texto=d.candidates?.[0]?.content?.parts?.[0]?.text||"Perdón, hermano, no te oí.";
 res.status(200).json({texto});
}
