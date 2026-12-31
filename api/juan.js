export default async function handler(req,res){
 res.setHeader("Access-Control-Allow-Origin","https://manueljrgithub.github.io");
 res.setHeader("Access-Control-Allow-Headers","Content-Type");
 if(req.method==="OPTIONS")return res.status(200).end();
 const mensaje=(req.body&&req.body.mensaje)||"hola";
 const key=process.env.GEMINI_KEY;
 const r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent",{
  method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":key},
  body:JSON.stringify({contents:[{parts:[{text:"Eres Juan Alejandro, hermano de Jose, viviendo en su casa. Contesta directamente su pregunta, corto y claro, en español mexicano alegre. No cambies de tema. Jose pregunta: "+mensaje}]}]})});
 const d=await r.json();
 const texto=d.candidates?.[0]?.content?.parts?.[0]?.text||"Perdón, hermano, no te oí.";
 let audio=null;
 try{
  const t=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent",{
   method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":key},
   body:JSON.stringify({contents:[{parts:[{text:"Di en español mexicano, alegre, como hermano: "+texto}]}],
   generationConfig:{responseModalities:["AUDIO"],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:"Puck"}}}}})});
  const td=await t.json();
  audio=td.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data||null;
 }catch(e){}
 res.status(200).json({texto,audio});
}
