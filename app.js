// -------------------- Node.js + Express server --------------------
import express from "express";
import fetch from "node-fetch"; // npm install node-fetch
import path from "path";

const app = express();
const PORT = process.env.PORT || 3000;

// 🔴 Put your Hugging Face token here
const HF_API_KEY = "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";

app.use(express.json());
app.use(express.static("public")); // serve static files (HTML/CSS/JS)

// Proxy endpoint to Hugging Face API
app.post("/api/chat", async (req, res) => {
    const { text } = req.body;

    try {
        const response = await fetch(
            "https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2",
            {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${HF_API_KEY}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    inputs: text,
                    parameters: {
                        max_new_tokens: 200,
                        temperature: 0.7,
                        return_full_text: false
                    }
                })
            }
        );

        const data = await response.json();
        res.json(data);

    } catch (err) {
        res.status(500).json({ error: "Server error" });
    }
});

// Serve frontend HTML
app.get("/", (req, res) => {
    res.send(`
<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8">
<title>AI Chat</title>
<style>
body { margin:0; font-family:Inter,Arial,sans-serif; background:#0f172a; color:#e5e7eb; display:flex; flex-direction:column; height:100vh; }
header { background:#020617; padding:15px; text-align:center; font-size:20px; font-weight:600; }
#chat { flex:1; padding:20px; overflow-y:auto; }
.msg { max-width:75%; padding:12px 16px; border-radius:14px; margin-bottom:12px; line-height:1.4; white-space:pre-wrap; }
.user { background:#2563eb; margin-left:auto; }
.bot { background:#1e293b; }
#inputBox { display:flex; padding:15px; background:#020617; }
input { flex:1; padding:12px; border-radius:12px; border:none; outline:none; font-size:15px; }
button { margin-left:10px; padding:12px 20px; border-radius:12px; border:none; cursor:pointer; background:#22c55e; font-weight:bold; font-size:15px; }
</style>
</head>
<body>
<header>AI Chat (Free)</header>
<div id="chat"></div>
<div id="inputBox">
    <input id="input" placeholder="Напиши сообщение..." />
    <button onclick="send()">▶</button>
</div>
<script>
const chat = document.getElementById("chat");
const input = document.getElementById("input");

function addMsg(text, cls){
    const div=document.createElement("div");
    div.className="msg "+cls;
    div.innerText=text;
    chat.appendChild(div);
    chat.scrollTop=chat.scrollHeight;
}

async function send(){
    const text=input.value.trim();
    if(!text) return;
    addMsg(text,"user");
    input.value="";
    const thinking=document.createElement("div");
    thinking.className="msg bot";
    thinking.innerText="Думаю...";
    chat.appendChild(thinking);
    chat.scrollTop=chat.scrollHeight;

    try{
        const res=await fetch("/api/chat",{
            method:"POST",
            headers:{"Content-Type":"application/json"},
            body:JSON.stringify({text})
        });
        const data=await res.json();
        thinking.remove();
        if(data.error){
            addMsg("Ошибка: "+data.error,"bot");
        } else if(Array.isArray(data)){
            addMsg(data[0].generated_text || "Нет ответа","bot");
        } else {
            addMsg("Неожиданный ответ от сервера","bot");
        }
    } catch(err){
        thinking.remove();
        addMsg("Ошибка соединения","bot");
    }
}

input.addEventListener("keydown", e=>{
    if(e.key==="Enter") send();
});
</script>
</body>
</html>
    `);
});

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
