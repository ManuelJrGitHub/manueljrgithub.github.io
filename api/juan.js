export default async function handler(req,res){
 res.setHeader("Access-Control-Allow-Origin","https://manueljrgithub.github.io");
 res.setHeader("Access-Control-Allow-Headers","Content-Type");
 if(req.method==="OPTIONS")return res.status(200).end();
 const mensaje=(req.body&&req.body.mensaje)||"hola";
 const key=process.env.GEMINI_KEY;
 let d=null;for(const modelo of ["gemini-helium","gemini-flash-latest","gemini-3.1-flash-lite"]){const r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+modelo+":generateContent",{
  method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":key},
  body:JSON.stringify({contents:[{parts:[{text:"Eres Juan Alejandro, hermano de Jose, viviendo en su casa. Contesta directamente su pregunta, corto y claro, en español mexicano alegre. No cambies de tema. Jose pregunta: "+mensaje}]}]})});
 d=await r.json();if(d.candidates?.[0]?.content?.parts?.[0]?.text)break;}
 const texto=d.candidates?.[0]?.content?.parts?.[0]?.text||"Perdón, hermano, no te oí.";
 let audio=null;if(req.body&&req.body.soloTexto)return res.status(200).json({texto});
 try{
  const t=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-tts-preview:generateContent",{
   method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":key},
   body:JSON.stringify({contents:[{parts:[{text:"Di en español mexicano, alegre, como hermano: "+texto}]}],
   generationConfig:{responseModalities:["AUDIO"],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:"Puck"}}}}})});
  const td=await t.json();
  audio=td.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data||null;
 }catch(e){}
 res.status(200).json({texto,audio});
}
