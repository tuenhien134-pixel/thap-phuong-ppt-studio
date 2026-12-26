import { CreateMLCEngine } from "https://esm.run/@mlc-ai/web-llm";

const MODEL = "Qwen2.5-0.5B-Instruct-q4f16_1-MLC";
const $ = (id) => document.getElementById(id);
let engine = null;
let lastReport = "";
let busy = false;

function setStatus(message, progress = null) {
  $("statusText").textContent = message;
  if (progress !== null) $("progressBar").style.width = `${Math.max(0, Math.min(100, progress * 100))}%`;
}
function addResult(name, content) {
  const card = document.createElement("article");
  card.className = "result";
  const heading = document.createElement("h3");
  heading.textContent = name;
  const body = document.createElement("p");
  body.textContent = content;
  card.append(heading, body);
  $("results").append(card);
  return body;
}
function checkDevice() {
  const supported = !!navigator.gpu;
  $("gpuState").textContent = supported ? "WebGPU có sẵn · cần kiểm tra khi tải model" : "Không phát hiện WebGPU";
  if (!supported) setStatus("Thiết bị/trình duyệt chưa cung cấp WebGPU. Bản này chưa thể chạy model.", 0);
  return supported;
}
async function startAI() {
  if (engine || busy) return;
  if (!checkDevice()) return;
  busy = true; $("startBtn").disabled = true;
  $("runtimePill").textContent = "Đang tải model";
  try {
    engine = await CreateMLCEngine(MODEL, {
      initProgressCallback: (report) => {
        const p = typeof report.progress === "number" ? report.progress : 0;
        setStatus(report.text || "Đang tải mô hình…", p);
      }
    });
    $("runtimePill").textContent = "AI đã sẵn sàng";
    $("runBtn").disabled = false;
    $("stopBtn").disabled = false;
    setStatus("Mô hình đã khởi động. Có thể giao nhiệm vụ cho Swarm.", 1);
  } catch (err) {
    engine = null;
    $("runtimePill").textContent = "Khởi động thất bại";
    setStatus(`Không tải được model: ${err?.message || err}. Hãy thử Chrome mới nhất và kiểm tra WebGPU/GPU.`, 0);
  } finally {
    busy = false; $("startBtn").disabled = !!engine;
  }
}
async function askAgent(role, instruction, task) {
  const response = await engine.chat.completions.create({
    messages: [
      { role: "system", content: `Bạn là tác nhân ${role} trong hệ thống Thập Phương Swarm. Trả lời bằng tiếng Việt, rõ ràng, thực tế, không bịa dữ kiện. ${instruction}` },
      { role: "user", content: task }
    ],
    temperature: 0.65,
    max_tokens: 420
  });
  return response.choices?.[0]?.message?.content?.trim() || "Không có nội dung trả về.";
}
async function runSwarm() {
  const task = $("taskInput").value.trim();
  if (!task || !engine || busy) return;
  busy = true; $("runBtn").disabled = true; $("clearBtn").disabled = true;
  $("results").replaceChildren();
  const steps = [
    ["01 · RESEARCHER", "Làm rõ mục tiêu, dữ kiện đã có, giả định và điểm còn thiếu. Không tự bịa thông tin."],
    ["02 · PLANNER", "Dựa trên phân tích trước đó, lập kế hoạch theo từng bước, ưu tiên phương án đơn giản và khả thi."],
    ["03 · CREATOR", "Thực hiện kế hoạch, tạo ra kết quả cụ thể, dễ dùng. Nếu là ý tưởng, hãy có ví dụ."],
    ["04 · REVIEWER", "Kiểm tra tính đúng đắn, tính khả thi, điểm yếu và đề xuất bản hoàn thiện."]
  ];
  let shared = `NHIỆM VỤ GỐC:\n${task}`;
  const report = [];
  try {
    for (let i = 0; i < steps.length; i++) {
      const [name, instruction] = steps[i];
      const body = addResult(name, "Đang xử lý…");
      const output = await askAgent(name, `${instruction}\n\nBối cảnh và kết quả từ các tác nhân trước:\n${shared}`, task);
      body.textContent = output;
      shared += `\n\n${name}:\n${output}`;
      report.push(`${name}\n${output}`);
      setStatus(`Đã hoàn thành ${i + 1}/4 tác nhân.`, (i + 1) / 4);
    }
    lastReport = `THẬP PHƯƠNG SWARM\nNhiệm vụ: ${task}\n\n${report.join("\n\n")}`;
    const old = JSON.parse(localStorage.getItem("tp_swarm_history") || "[]");
    old.unshift({ task, report: lastReport, time: new Date().toISOString() });
    localStorage.setItem("tp_swarm_history", JSON.stringify(old.slice(0, 10)));
    setStatus("Swarm đã hoàn thành nhiệm vụ.", 1);
  } catch (err) {
    setStatus(`Có lỗi khi chạy Swarm: ${err?.message || err}`, 0);
  } finally {
    busy = false; $("runBtn").disabled = !engine; $("clearBtn").disabled = false;
  }
}
function stopAI() {
  // WebLLM does not expose a universal hard-stop API for an in-flight generation.
  // Releasing the reference lets the page be reloaded to fully reset the runtime.
  engine = null;
  $("runBtn").disabled = true; $("startBtn").disabled = false; $("stopBtn").disabled = true;
  $("runtimePill").textContent = "Đã ngắt phiên";
  setStatus("Đã ngắt phiên ở giao diện. Nếu model còn chiếm bộ nhớ, hãy tải lại trang.", 0);
}
$("startBtn").addEventListener("click", startAI);
$("stopBtn").addEventListener("click", stopAI);
$("runBtn").addEventListener("click", runSwarm);
$("clearBtn").addEventListener("click", () => { $("taskInput").value = ""; $("results").replaceChildren(); lastReport = ""; });
$("exportBtn").addEventListener("click", () => {
  if (!lastReport) { alert("Chưa có kết quả để xuất."); return; }
  const blob = new Blob([lastReport], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = "thap-phuong-ket-qua.txt"; a.click();
  URL.revokeObjectURL(url);
});
if ("serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
checkDevice();
