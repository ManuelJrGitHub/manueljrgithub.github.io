export default async function handler(req,res){
 res.setHeader("Access-Control-Allow-Origin","https://manueljrgithub.github.io");
 res.setHeader("Access-Control-Allow-Headers","Content-Type");
 if(req.method==="OPTIONS")return res.status(200).end();
 const mensaje=(req.body&&req.body.mensaje)||"hola";
 if(req.body&&req.body.soloVoz){const t=await fetch("https://api.deepgram.com/v1/speak?model=aura-2-javier-es&encoding=linear16&sample_rate=24000",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Token "+process.env.DEEPGRAM_KEY},body:JSON.stringify({text:mensaje})});const buf=Buffer.from(await t.arrayBuffer());return res.status(200).json({audio:buf.length>1000?buf.subarray(44).toString("base64"):null});}
 const key=process.env.GEMINI_KEY;
 let d=null;for(const modelo of ["gemini-3.1-flash-lite","gemma-4-31b-it","gemini-3-flash-preview","gemma-4-26b-it","gemini-helium","gemini-flash-latest","gemini-3.5-flash-lite"]){const r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+modelo+":generateContent",{
  method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":key},
  body:JSON.stringify({generationConfig:{temperature:1.1,topP:0.95,maxOutputTokens:300},contents:[{parts:[{text:(req.body&&req.body.accion)?"Eres Juan Alejandro viviendo en casa de tu hermano Jose. Decide qué hacer ahora según el contexto. Acciones: caminar, seguir, saludar, bailar, xbox, alitas, gato, arriba, descansar. Responde SOLO JSON {\"accion\":\"una\",\"frase\":\"frase corta en español mexicano sobre lo que harás\"}. Contexto: "+mensaje:"Eres Juan Alejandro, hermano de Jose, viviendo en su casa con su gato. Piensa como persona real: recuerda el contexto, varía tus palabras, NO repitas saludos ni frases hechas, no digas siempre qué onda carnal. Contesta EXACTAMENTE lo que te preguntan, en máximo 2 frases cortas y máximo 25 palabras, natural, en español mexicano, con humor de hermano. Nada de discursos largos. Responde SOLO tu frase, sin explicar nada. Mensaje o situación: "+mensaje}]}]})});
 d=await r.json();const tx=d.candidates?.[0]?.content?.parts?.map(x=>x.text||"").join("")||"";
 if(tx&&tx.length<220&&!tx.includes("*")&&!/Persona:|Constraint|Option|Draft/.test(tx)){d={candidates:[{content:{parts:[{text:tx.trim()}]}}]};break;}d=null;}
 let texto=d.candidates?.[0]?.content?.parts?.[0]?.text||["Espérame tantito, hermano, ando pensando.","Ahorita te digo, carnal, déjame ver.","¿Eh? Repíteme eso, bro.","Ando en lo mío, pero te escucho, hermano."][Math.floor(Math.random()*4)];let accion=null;
 if(req.body&&req.body.accion){try{const j=JSON.parse(texto.replace(/```json|```/g,""));accion=j.accion;texto=j.frase||texto;}catch(e){}}
 let audio=null;if(req.body&&req.body.soloTexto)return res.status(200).json({texto});
 try{const t=await fetch("https://api.deepgram.com/v1/speak?model=aura-2-javier-es&encoding=linear16&sample_rate=24000",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Token "+process.env.DEEPGRAM_KEY},body:JSON.stringify({text:texto})});const buf=Buffer.from(await t.arrayBuffer());if(buf.length>1000)audio=buf.subarray(44).toString("base64");}catch(e){}
 res.status(200).json({texto,audio,accion});
}
