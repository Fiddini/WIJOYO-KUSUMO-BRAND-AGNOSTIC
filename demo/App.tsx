import React, { useRef, useState } from "react";
import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex } from "@noble/hashes/utils.js";
import { ArrowDown, BadgeCheck, ChevronDown, Cpu, Database, FileCode2, Globe, Inbox, Layers, Lock, MessageSquareText, Network, ShieldCheck, Sparkles, Wifi } from "lucide-react";

const modelSha256 = "2419cb0d92606af9d28741d0b8321093434ba8d64e1ec548719028beab57b257";
const hashChunkBytes = 4 * 1024 * 1024;

const evidence = [
  {
    label: "File",
    value: "PB-AI-06/output.Q4_K_M.transfer.gguf",
    detail: "397.808.160 byte",
    meta: "Integritas terverifikasi",
    icon: FileCode2,
    note: "Pemeriksaan RVCI mencocokkan SHA-256 salinan model. Pemeriksaan Anda tersedia di bagian pembuktian.",
  },
  {
    label: "Model",
    value: "pb6-wijoyo",
    detail: "397 MB",
    meta: "Dilaporkan dalam catatan demo",
    icon: Database,
    note: "Pembuatan model dengan Ollama dilaporkan. Demo publik tidak menjalankan model tersebut.",
  },
  {
    label: "Test tanpa teks",
    value: "Jawab UNKNOWN",
    detail: "UNKNOWN pada masukan kosong",
    meta: "Simulasi browser",
    icon: ShieldCheck,
    note: "Ketika tidak ada teks, jawaban tidak dibuat-buat.",
  },
  {
    label: "Test dengan teks local",
    value: "Jawaban dilaporkan sesuai",
    detail: "TCP 5100 dan konfigurasi terkait",
    meta: "Belum terverifikasi melalui demo",
    icon: BadgeCheck,
    note: "Catatan uji awal; belum diverifikasi melalui demo ini.",
  },
];

const founders = [
  { name: "ALDO", role: "Terima & catat", detail: "Menerima pertanyaan dan mencatatnya apa adanya, tanpa menambah isi di luar teks yang diberikan." },
  { name: "ARGA", role: "Periksa & susun", detail: "Memeriksa teks yang tersedia, lalu menyusun jawaban hanya dari teks itu." },
  { name: "SUFI", role: "Jawab & simpan", detail: "Menyampaikan jawaban dan menyimpan tanda terimanya di Kotak Masuk." },
];

type InboxRecord = { id: string; value: { question: string; answer: string }; created_at: string };

function SectionHeading({ no, eyebrow, title, copy }: { no: string; eyebrow: string; title: string; copy: string }) {
  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-3 text-sm font-bold tracking-[0.18em] uppercase text-[var(--primary)]">
        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)]">{no}</span>
        {eyebrow}
      </div>
      <h2 className="font-display mt-5 text-[clamp(2rem,5vw,3.4rem)] leading-[1.02] font-semibold tracking-[-0.025em] [overflow-wrap:anywhere]">{title}</h2>
      <p className="mt-4 text-lg leading-relaxed text-[var(--muted)] [overflow-wrap:anywhere]">{copy}</p>
    </div>
  );
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(() => window.location.hash === "#demo-options");
  const [proof, setProof] = useState("");
  const [view, setView] = useState<"cards" | "table">("cards");
  const [showDetail, setShowDetail] = useState(false);
  const [trustOpen, setTrustOpen] = useState(() => window.location.hash === "#trust-house");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState("");
  const [inbox, setInbox] = useState<InboxRecord[]>([]);
  const [activeFounder, setActiveFounder] = useState("ALDO");
  const [usageMode, setUsageMode] = useState<"session" | "no-save">("session");
  const proofRequest = useRef(0);

  async function verifyFile(file: File | undefined) {
    const request = ++proofRequest.current;
    if (!file) {
      setProof("");
      return;
    }
    setProof("Menghitung SHA-256…");
    try {
      const hash = sha256.create();
      for (let offset = 0; offset < file.size; offset += hashChunkBytes) {
        const bytes = await file.slice(offset, offset + hashChunkBytes).arrayBuffer();
        if (request !== proofRequest.current) return;
        hash.update(new Uint8Array(bytes));
      }
      const actual = bytesToHex(hash.digest());
      const result = actual === modelSha256 ? "PASS — hash cocok" : "FAIL — hash berbeda";
      setProof(result + " | " + actual);
    } catch {
      if (request === proofRequest.current) {
        setProof("NOT VERIFIED — berkas tidak dapat dibaca. Pilih kembali berkas untuk mencoba lagi.");
      }
    }
  }

  function openTrustHouse() {
    setTrustOpen(true);
    window.setTimeout(() => {
      document.getElementById("trust-house")?.scrollIntoView({ behavior: "smooth" });
    }, 30);
  }

  function askWijoyo() {
    const text = question.trim();
    if (!text) {
      setAnswer("UNKNOWN");
      setSaveStatus("Tanpa teks — jawab UNKNOWN. Tidak ada yang disimpan ke Kotak Masuk.");
      return;
    }
    const computed = `Simulasi penerimaan teks: “${text}”. Ini bukan jawaban AI.`;
    setAnswer(computed);
    if (usageMode === "session") {
      setInbox(previous => [...previous, {
        id: String(previous.length + 1),
        value: { question: text, answer: computed },
        created_at: new Date().toISOString(),
      }]);
      setSaveStatus("Tanda terima tercatat selama halaman ini terbuka.");
    } else {
      setSaveStatus("Mode tanpa penyimpanan aktif. Tanda terima tidak ditambahkan.");
    }
    setQuestion("");
  }

  const active = founders.find((f) => f.name === activeFounder) ?? founders[0];

  return (
    <div data-safe-area-inset-root style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)" }} className="min-h-screen bg-[var(--paper)] text-[var(--ink)] overflow-x-clip">
      <header data-safe-area-sticky-top style={{ top: "var(--safe-area-inset-top)" }} className="sticky z-20 border-b border-[var(--line)] bg-[var(--paper)]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <a href="#atas" className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--primary)] text-lg font-bold text-white">W</span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-extrabold">Wijoyo Rumah</span>
              <span className="block text-xs font-semibold tracking-widest text-[var(--muted)] uppercase">Demo Wakaf</span>
            </span>
          </a>
          <nav className="flex flex-wrap items-center gap-1 text-sm font-semibold sm:gap-2">
            <a href="https://fiddini.github.io/WIJOYO-KUSUMO-BRAND-AGNOSTIC/" target="_blank" rel="noopener" aria-label="WIJOYO KUSUMO | Wakaf Ilmu dan Teknologi" className="rounded-full px-2 py-2 hover:bg-[var(--surface-2)] sm:px-3">WIJOYO KUSUMO</a>
            <a href="#cara-pakai" className="rounded-full px-2 py-2 hover:bg-[var(--surface-2)] sm:px-3">Cara Pakai</a>
            <a href="#definisi" className="rounded-full px-2 py-2 hover:bg-[var(--surface-2)] sm:px-3">Definisi</a>
            <a href="#integrasi" className="rounded-full px-2 py-2 hover:bg-[var(--surface-2)] sm:px-3">Integrasi</a>
            <a href="#volume" className="rounded-full px-2 py-2 hover:bg-[var(--surface-2)] sm:px-3">Volume</a>
            <a href="#bukti" className="rounded-full bg-[var(--primary)] px-3 py-2 text-white">Bukti</a>
          </nav>
        </div>
      </header>

      <main id="atas">
        {/* HERO */}
        <section className="border-b border-[var(--line)]">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-20">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold tracking-[0.16em] uppercase">
              <span className="rounded-full bg-[var(--teal-soft)] px-3 py-2 text-[var(--primary)]">Demo Wakaf</span>
              <span className="rounded-full border border-[var(--line)] px-3 py-2">Transparansi dan pembuktian</span>
            </div>
            <h1 className="font-display mt-7 max-w-5xl text-[clamp(2.8rem,8vw,6.2rem)] leading-[0.92] font-semibold tracking-[-0.045em] [overflow-wrap:anywhere]">
              WIJOYO TRUST HOUSE <span className="text-[var(--primary)]">— Pemecah Batu.</span>
            </h1>
            <p className="mt-6 max-w-3xl text-[clamp(1.2rem,2.4vw,1.75rem)] leading-snug font-medium [overflow-wrap:anywhere]">
              Wakaf Ilmu dan Teknologi untuk Kemandirian Manusia. Pelajari arsitektur dan periksa bukti penelitian secara mandiri.
            </p>

            <button type="button" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="demo-options" className="mt-8 flex items-center gap-3 rounded-2xl bg-[var(--primary)] px-6 py-4 font-extrabold text-white">MULAI DEMONSTRASI &amp; PEMBUKTIAN <ChevronDown size={24}/></button>
            {menuOpen && <div id="demo-options" className="mt-4 grid gap-4 md:grid-cols-2">
              <button type="button" onClick={openTrustHouse} className="rounded-3xl border border-[var(--line)] p-6 text-left"><h2 className="text-xl font-bold">WIJOYO TRUST HOUSE</h2><p className="mt-2">Jelajahi antarmuka Tanya Wijoyo dan peran ALDO, ARGA, SUFI.</p></button>
              <a href="#pemecah-batu" className="rounded-3xl border border-[var(--line)] p-6"><h2 className="text-xl font-bold">PEMECAH BATU</h2><p className="mt-2">Periksa hasil penelitian dan integritas artefak secara mandiri.</p></a>
            </div>}
            <p className="mt-3 text-sm text-[var(--muted)]">Akses demonstrasi gratis. Integrasi AI lokal dan layanan eksternal masih dalam pengembangan.</p>
            <div className="mt-5">
              <a href="../RUMAH-INSTALL.zip" download className="inline-block rounded-2xl border border-[var(--primary)] px-5 py-3 font-bold text-[var(--primary)]">DOWNLOAD GRATIS</a>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[var(--muted)]">Installer Rumah untuk komputer Anda. Uji instalasi lokal mencakup kirim dan koreksi prompt, tanda terima di Kotak Masuk, dan pencarian Knowledge bawaan. Integrasi AI belum terverifikasi.</p>
            </div>
            <article className="mt-10 flex flex-col gap-2 rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="min-w-0">
                <p className="text-xs font-bold tracking-[0.18em] text-[var(--primary)] uppercase">Website resmi program</p>
                <h2 className="mt-2 text-lg font-bold [overflow-wrap:anywhere]">
                  <a href="https://fiddini.github.io/WIJOYO-KUSUMO-BRAND-AGNOSTIC/" target="_blank" rel="noopener" className="underline decoration-[var(--gold)] decoration-2 underline-offset-4 hover:text-[var(--primary)]">WIJOYO KUSUMO | Wakaf Ilmu dan Teknologi</a>
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">Informasi program Wakaf Ilmu dan Teknologi.</p>
              </div>
              <a href="https://fiddini.github.io/WIJOYO-KUSUMO-BRAND-AGNOSTIC/" target="_blank" rel="noopener" className="shrink-0 rounded-full border border-[var(--line)] px-4 py-2 text-sm font-bold text-[var(--primary)]">Lihat website →</a>
            </article>

            <div className="mt-6 grid gap-3 md:grid-cols-3">
              <div className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5">
                <p className="text-sm font-bold text-[var(--muted)]">Inti demo</p>
                <p className="mt-2 text-xl font-bold">Integrasi</p>
                <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">Contoh konfigurasi dan target penyambungan perangkat.</p>
              </div>
              <div className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5">
                <p className="text-sm font-bold text-[var(--muted)]">Inti demo</p>
                <p className="mt-2 text-xl font-bold">Optimasi ukuran model</p>
                <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">Pengurangan ukuran artefak; retensi kualitas masih perlu diuji.</p>
              </div>
              <div className="rounded-3xl bg-[var(--primary)] p-5 text-white">
                <p className="text-sm font-bold text-white/80">Cara menilai demo ini</p>
                <p className="mt-2 text-xl font-bold">Lihat buktinya</p>
                <p className="mt-1 text-sm leading-relaxed text-white/85">Fokus pada apa yang tercatat dan teruji.</p>
              </div>
            </div>
            <a href="#definisi" className="mt-8 inline-flex items-center gap-2 font-bold text-[var(--primary)]">Lihat definisi lengkap <ArrowDown size={18} /></a>
          </div>
        </section>

        <section id="cara-pakai" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-10 sm:px-6">
          <SectionHeading no="00" eyebrow="Panduan" title="Uji secara mandiri" copy="Pilih modul melalui tombol utama. Antarmuka Rumah merupakan simulasi. Pemeriksaan SHA-256 pada Pemecah Batu berjalan secara lokal di browser." />
          <fieldset className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
            <legend className="mb-2 font-bold">Cara pakai simulasi Rumah</legend>
            <label className="flex items-center gap-2"><input type="radio" name="usage-mode" checked={usageMode === "session"} onChange={() => setUsageMode("session")} /> Dengan catatan sesi</label>
            <label className="flex items-center gap-2"><input type="radio" name="usage-mode" checked={usageMode === "no-save"} onChange={() => setUsageMode("no-save")} /> Tanpa penyimpanan</label>
          </fieldset>
        </section>
        {/* WIJOYO TRUST HOUSE */}
        <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 sm:pt-14">
          <div className="rounded-3xl border border-[var(--line)] bg-[var(--gold-soft)] px-5 py-5 sm:px-7">
            <p className="text-xl font-extrabold leading-snug [overflow-wrap:anywhere]">Demonstrasi publik tersedia tanpa biaya akses.</p>
            <p className="mt-2 leading-relaxed text-[var(--muted)]">Jelajahi simulasi antarmuka tanpa API Key atau login.</p>
          </div>
        </div>
        <section id="trust-house" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-10 sm:px-6 sm:py-14">
          <div className="overflow-hidden rounded-[2rem] border-2 border-[var(--primary)] bg-[var(--surface)] shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4 bg-[var(--primary)] px-5 py-6 text-white sm:px-8 sm:py-7">
              <div className="min-w-0">
                <p className="text-xs font-bold tracking-[0.22em] text-white/80 uppercase">Terbuka di halaman ini</p>
                <h2 className="font-display mt-2 text-[clamp(1.9rem,5vw,3.2rem)] leading-none font-semibold [overflow-wrap:anywhere]">WIJOYO TRUST HOUSE</h2>
                <p className="mt-2 text-base font-bold text-white/90">Wakaf Ilmu</p>
              </div>
              {trustOpen ? (
                <button type="button" onClick={() => setTrustOpen(false)} className="shrink-0 rounded-full border border-white/40 px-4 py-2 text-sm font-bold text-white hover:bg-white/10">Tutup</button>
              ) : (
                <button type="button" onClick={openTrustHouse} className="shrink-0 rounded-full bg-white px-5 py-3 text-sm font-extrabold text-[var(--primary)]">Buka WIJOYO TRUST HOUSE</button>
              )}
            </div>

            {!trustOpen ? (
              <div className="px-5 py-6 sm:px-8 sm:py-8">
                <p className="max-w-3xl text-lg leading-relaxed text-[var(--muted)]">Tekan tombol besar di atas untuk membuka Tanya Wijoyo, alur Founder, dan Kotak Masuk — semuanya di halaman ini.</p>
                <button type="button" onClick={openTrustHouse} className="mt-5 rounded-2xl bg-[var(--primary)] px-6 py-4 text-base font-extrabold text-white">Buka WIJOYO TRUST HOUSE</button>
              </div>
            ) : (
              <div className="space-y-5 px-4 py-6 sm:px-8 sm:py-8">
                <div className="flex flex-col gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface-2)] px-4 py-4 sm:flex-row sm:items-center sm:justify-between" aria-live="polite">
                  <p className="font-bold">Cara pakai yang dipilih: <span className="text-[var(--primary)]">{usageMode === "session" ? "Dengan catatan sesi" : "Tanpa penyimpanan"}</span></p>
                  <a href="#cara-pakai" className="shrink-0 rounded-full border border-[var(--line)] bg-white px-4 py-2 text-sm font-bold">Ganti cara pakai</a>
                </div>
                <div className="rounded-2xl border border-[var(--line)] bg-[var(--gold-soft)] px-4 py-4">
                  <p className="font-bold">Simulasi antarmuka, bukan inferensi AI lokal.</p>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">Tidak memerlukan API Key. Jangan memasukkan informasi sensitif.</p>
                </div>
                {/* TANYA WIJOYO */}
                <article className="rounded-3xl border border-[var(--line)] bg-[var(--teal-soft)] p-5 sm:p-7">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--primary)] text-white"><MessageSquareText size={22} /></span>
                    <div><h3 className="text-2xl font-extrabold">Kotak Tanya Wijoyo</h3><p className="text-sm text-[var(--muted)]">Tulis pertanyaanmu, lalu tekan Tanya.</p></div>
                  </div>
                  <label htmlFor="tanya-wijoyo" className="mt-6 block text-sm font-bold">Pertanyaan</label>
                  <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                    <input id="tanya-wijoyo" value={question} onChange={(e) => setQuestion(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") askWijoyo(); }} placeholder="Contoh: Apa isi teks yang saya berikan?" className="min-w-0 flex-1 rounded-2xl border border-[var(--line)] bg-white px-4 py-4 text-base text-[var(--ink)] outline-none focus:ring-2 focus:ring-[var(--primary)]" />
                    <button type="button" onClick={askWijoyo} className="shrink-0 rounded-2xl bg-[var(--primary)] px-7 py-4 text-base font-extrabold text-white disabled:opacity-60">Tanya</button>
                  </div>
                  <div className="mt-5 rounded-2xl border border-[var(--line)] bg-white p-4 sm:p-5" aria-live="polite">
                    <p className="text-xs font-bold tracking-[0.18em] text-[var(--muted)] uppercase">Jawaban</p>
                    <p className="mt-2 text-lg leading-relaxed font-semibold [overflow-wrap:anywhere]">{answer ?? "Belum ada pertanyaan. Tulis teks, lalu tekan Tanya."}</p>
                    {saveStatus && <p className="mt-3 text-sm leading-relaxed text-[var(--muted)] [overflow-wrap:anywhere]">{saveStatus}</p>}
                  </div>
                  <p className="mt-3 text-sm text-[var(--muted)]">Simulasi: masukan kosong → UNKNOWN; masukan berisi teks → tanda terima teks.</p>
                </article>

                {/* FOUNDER */}
                <section aria-label="Ilustrasi peran agen">
                  <h3 className="text-xl font-extrabold">Ilustrasi peran agen</h3>
                  <p className="mt-1 text-sm text-[var(--muted)]">Tekan salah satu kotak untuk melihat perannya.</p>
                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    {founders.map((f) => (
                      <button key={f.name} type="button" onClick={() => setActiveFounder(f.name)} aria-pressed={activeFounder === f.name} className={`rounded-3xl border-2 p-5 text-left transition ${activeFounder === f.name ? "border-[var(--primary)] bg-[var(--teal-soft)]" : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--primary)]/50"}`}>
                        <span className="font-display text-3xl font-semibold">{f.name}</span>
                        <span className="mt-2 block text-sm font-bold text-[var(--primary)]">{f.role}</span>
                      </button>
                    ))}
                  </div>
                  <div className="mt-3 rounded-2xl border border-[var(--line)] bg-[var(--gold-soft)] px-5 py-4" aria-live="polite">
                    <p className="font-bold">{active.name} — {active.role}</p>
                    <p className="mt-1 leading-relaxed text-[var(--muted)]">{active.detail}</p>
                    <p className="mt-2 text-sm font-bold">Alur: ALDO → ARGA → SUFI</p>
                  </div>
                </section>

                {/* KOTAK MASUK */}
                <section className="rounded-3xl border border-[var(--line)] bg-[var(--surface-2)] p-5 sm:p-6" aria-label="Kotak Masuk">
                  <div className="flex items-center gap-3"><Inbox className="text-[var(--primary)]" /><h3 className="text-2xl font-extrabold">Kotak Masuk</h3><span className="rounded-full bg-white px-3 py-1 text-sm font-bold">{inbox.length} tanda terima</span></div>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">Catatan sementara dalam sesi browser. Tidak dikirim ke server.</p>
                  <div className="mt-4 space-y-3">
                    {inbox.length === 0 ? (
                      <p className="rounded-2xl border border-dashed border-[var(--line)] bg-white px-4 py-5 text-[var(--muted)]">Belum ada tanda terima. Ajukan pertanyaan di Kotak Tanya Wijoyo.</p>
                    ) : (
                      [...inbox].reverse().map((item) => (
                        <article key={item.id} className="rounded-2xl border border-[var(--line)] bg-white p-4 sm:p-5">
                          <p className="text-xs font-bold tracking-[0.16em] text-[var(--primary)] uppercase">Tanda terima • {item.created_at ? new Date(item.created_at).toLocaleString("id-ID") : "Tersimpan"}</p>
                          <p className="mt-2 font-bold [overflow-wrap:anywhere]">Tanya: {item.value?.question}</p>
                          <p className="mt-1 leading-relaxed text-[var(--muted)] [overflow-wrap:anywhere]">Jawab: {item.value?.answer}</p>
                        </article>
                      ))
                    )}
                  </div>
                </section>

                {/* BATASAN */}
                <section className="flex flex-col gap-3 rounded-3xl border border-[var(--line)] bg-[var(--gold-soft)] p-5 sm:flex-row sm:items-center sm:gap-4 sm:p-6">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-[var(--primary)]"><Lock size={22} /></span>
                  <div><h3 className="text-xl font-extrabold">Batasan</h3><p className="mt-1 leading-relaxed text-[var(--muted)]">Privat tetap privat, tidak tampil di sini. Demo ini tidak meminta kunci apa pun dan tidak menampilkan data privat.</p></div>
                </section>
              </div>
            )}
          </div>
        </section>

        {/* DEFINITION */}
        <section id="definisi" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-14 sm:px-6 sm:py-20">
          <div className="overflow-hidden rounded-[2rem] border border-[var(--line)] bg-[var(--surface)] sm:rounded-[2.5rem]">
            <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
              <div className="p-6 sm:p-10 lg:p-14">
                <p className="text-sm font-bold tracking-[0.2em] text-[var(--gold)] uppercase">Definisi besar</p>
                <h2 className="font-display mt-5 text-[clamp(2.2rem,5vw,4.2rem)] leading-[0.98] font-semibold [overflow-wrap:anywhere]">Pemecah Batu <span className="text-[var(--gold)]">=</span> Integrasi + Optimasi ukuran model.</h2>
                <p className="mt-6 max-w-xl text-lg leading-relaxed text-[var(--muted)]">Dua hal ini dibuktikan terpisah, lalu dibaca sebagai satu kemampuan.</p>
              </div>
              <div className="border-t border-[var(--line)] bg-[var(--teal-soft)] p-6 sm:p-10 lg:border-t-0 lg:border-l">
                <div className="space-y-5">
                  <div className="flex gap-4"><span className="text-2xl font-bold text-[var(--gold)]">01</span><div><h3 className="text-xl font-bold">Integrasi</h3><p className="mt-1 leading-relaxed text-[var(--muted)]">Bagian-bagiannya tersambung dan bekerja bersama.</p></div></div>
                  <div className="h-px bg-[var(--gold)]/40" />
                  <div className="flex gap-4"><span className="text-2xl font-bold text-[var(--gold)]">02</span><div><h3 className="text-xl font-bold">Optimasi ukuran model</h3><p className="mt-1 leading-relaxed text-[var(--muted)]">Ukuran artefak dikurangi; kualitas harus diuji terpisah.</p></div></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PART 1 */}
        <section id="integrasi" className="border-y border-[var(--line)] bg-[var(--surface-2)]">
          <div className="mx-auto max-w-6xl scroll-mt-24 px-4 py-14 sm:px-6 sm:py-20">
            <SectionHeading no="01" eyebrow="Bagian 1 — Integrasi" title="Integrasi Plug & Play — target 15 menit" copy="Konfigurasi dan target integrasi dari catatan demo; koneksi perangkat tidak diuji di browser." />
            <div className="mt-10 grid gap-4 lg:grid-cols-[1fr_1.25fr]">
              <article className="rounded-3xl border border-[var(--line)] bg-[var(--teal-soft)] p-6 sm:p-8">
                <div className="flex items-center gap-3"><Wifi className="text-[var(--primary)]" /><h3 className="text-2xl font-bold">P&P 15 menit via WiFi</h3></div>
                <p className="mt-4 text-lg leading-relaxed text-[var(--muted)]">Jalur awal yang dipakai untuk memulai penyambungan.</p>
                <div className="mt-7 flex items-end gap-3"><span className="font-display text-7xl leading-none font-semibold text-[var(--primary)]">15</span><span className="pb-1 text-lg font-bold">menit</span></div>
                <p className="mt-3 text-sm font-semibold tracking-wide uppercase">Plug & Play</p>
              </article>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { icon: Network, name: "TCP", port: "5100", note: "Jalur komunikasi utama dalam demo." },
                  { icon: Wifi, name: "WiFi", port: "5001", note: "Jalur nirkabel yang digunakan." },
                  { icon: Globe, name: "MQTT", port: "1883", note: "Jalur pesan dalam sistem." },
                  { icon: Layers, name: "HTTP", port: "8080", note: "Jalur layanan berbasis web." },
                ].map((item) => (
                  <article key={item.name} className="rounded-3xl border border-[var(--line)] bg-[var(--paper)] p-5 sm:p-6">
                    <div className="flex items-center justify-between"><item.icon className="text-[var(--primary)]" /><span className="text-xs font-bold tracking-widest uppercase">Port</span></div>
                    <h3 className="mt-5 text-xl font-bold">{item.name}</h3>
                    <p className="font-display mt-1 text-4xl font-semibold text-[var(--primary)]">{item.port}</p>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{item.note}</p>
                  </article>
                ))}
              </div>
            </div>
            <div className="mt-4 flex flex-col gap-3 rounded-3xl border border-[var(--line)] bg-[var(--gold-soft)] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div><p className="font-bold">Deteksi jalur koneksi perangkat.</p><p className="mt-1 text-sm text-[var(--muted)]">Perilaku ini belum diperiksa melalui demo.</p></div>
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[var(--surface)] px-3 py-2 text-sm font-bold"><Sparkles size={16} className="text-[var(--gold)]" /> Belum terverifikasi</span>
            </div>
          </div>
        </section>

        {/* PART 2 */}
        <section id="volume" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-14 sm:px-6 sm:py-20">
          <SectionHeading no="02" eyebrow="Bagian 2 — Mengecilkan volume" title="Pemecah Batu dan penelitian optimasi model" copy="Rangkaian PB ditampilkan sebagai satu jalur kerja, dari awal sampai hasil yang dicatat." />
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            <article className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-7"><p className="text-sm font-bold text-[var(--muted)]">Rentang</p><p className="font-display mt-3 text-5xl font-semibold">PB 1 <span className="text-[var(--primary)]">→</span> 15</p><p className="mt-4 leading-relaxed text-[var(--muted)]">Rangkaian PB yang dibahas dalam demo.</p></article>
            <article className="rounded-3xl border-2 border-[var(--primary)] bg-[var(--teal-soft)] p-6 sm:p-7"><p className="text-sm font-bold text-[var(--muted)]">Hasil yang dicatat</p><p className="font-display mt-3 text-5xl font-semibold">PB-AI-06</p><p className="mt-3 text-2xl font-bold">397.808.160 byte</p><p className="mt-2 leading-relaxed text-[var(--muted)]">Angka yang ditampilkan persis seperti bukti.</p></article>
            <article className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-7"><p className="text-sm font-bold text-[var(--muted)]">Prinsip</p><p className="mt-3 text-3xl leading-tight font-bold">Retensi kualitas: belum terverifikasi.</p><p className="mt-3 leading-relaxed text-[var(--muted)]">Kuantisasi dilakukan melalui runtime/toolkit penelitian; bukan klaim kemampuan seluruh PB 1–15.</p></article>
          </div>
          <div className="mt-6 overflow-hidden rounded-3xl border border-[var(--line)]">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[var(--surface-2)] px-5 py-4 sm:px-7"><h3 className="text-lg font-bold">Alur yang ditunjukkan</h3><span className="text-sm font-semibold text-[var(--muted)]">PB 1 → PB-AI-06 → hasil</span></div>
            <div className="grid divide-y divide-[var(--line)] bg-[var(--surface)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <div className="p-5 sm:p-7"><p className="font-bold text-[var(--primary)]">Langkah 1</p><p className="mt-2 text-lg font-bold">PB 1 sampai 15</p><p className="mt-1 text-sm text-[var(--muted)]">Rangkaian kerja PB.</p></div>
              <div className="p-5 sm:p-7"><p className="font-bold text-[var(--primary)]">Langkah 2</p><p className="mt-2 text-lg font-bold">PB-AI-06</p><p className="mt-1 text-sm text-[var(--muted)]">Titik hasil yang ditunjukkan.</p></div>
              <div className="p-5 sm:p-7"><p className="font-bold text-[var(--primary)]">Langkah 3</p><p className="mt-2 text-lg font-bold">397.808.160 byte</p><p className="mt-1 text-sm text-[var(--muted)]">Hasil dan prinsip yang dicatat.</p></div>
            </div>
          </div>
        </section>

        <section id="pemecah-batu" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-12">
          <SectionHeading no="03" eyebrow="Pembuktian mandiri" title="Verifikasi integritas artefak" copy="Pilih berkas model Q4_K_M yang telah Anda peroleh secara sah. Browser menghitung SHA-256 tanpa mengunggah berkas. Kecocokan hash membuktikan integritas byte terhadap referensi, bukan kualitas AI."/>
          <div className="mt-6 rounded-3xl border border-[var(--line)] p-6">
            <p className="font-bold">Referensi SHA-256 model penelitian</p>
            <code className="mt-2 block break-all">{modelSha256}</code>
            <label className="mt-5 block font-bold" htmlFor="proof-file">Pilih berkas untuk diperiksa</label>
            <input id="proof-file" type="file" className="mt-3 max-w-full" onChange={event => void verifyFile(event.currentTarget.files?.[0])} />
            <p role="status" className="mt-4 break-all">{proof}</p>
            <a className="mt-5 inline-block font-bold underline" href="https://github.com/Fiddini/OTRIS-PEMECAH-BATU" target="_blank" rel="noopener noreferrer">Akses repository publik Pemecah Batu</a>
            <p className="mt-3 text-sm">Berkas model perlu diperoleh secara sah. Verdict penelitian RVCI mencatat PARTIAL PASS. Kesiapan produksi belum terverifikasi.</p>
          </div>
        </section>
        {/* EVIDENCE */}
        <section id="bukti" className="border-y border-[var(--line)] bg-[var(--surface-2)]">
          <div className="mx-auto max-w-6xl scroll-mt-24 px-4 py-14 sm:px-6 sm:py-20">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-3xl"><p className="text-sm font-bold tracking-[0.2em] text-[var(--gold)] uppercase">Bagian Bukti</p><h2 className="font-display mt-4 text-[clamp(2.2rem,5vw,4rem)] leading-[1] font-semibold">Catatan hasil penelitian</h2><p className="mt-4 text-lg leading-relaxed text-[var(--muted)]">Integritas artefak terverifikasi, hasil lain yang dilaporkan, dan perilaku simulasi ditandai pada tiap butir.</p></div>
              <div className="flex rounded-full border border-[var(--line)] bg-[var(--surface)] p-1 text-sm font-bold" role="group" aria-label="Pilih tampilan bukti">
                <button type="button" onClick={() => setView("cards")} aria-pressed={view === "cards"} className={`rounded-full px-4 py-2 transition ${view === "cards" ? "bg-[var(--primary)] text-white" : "text-[var(--ink)]"}`}>Kartu</button>
                <button type="button" onClick={() => setView("table")} aria-pressed={view === "table"} className={`rounded-full px-4 py-2 transition ${view === "table" ? "bg-[var(--primary)] text-white" : "text-[var(--ink)]"}`}>Tabel</button>
              </div>
            </div>

            {view === "cards" ? (
              <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {evidence.map((item) => (
                  <article key={item.label} className="flex min-h-[280px] flex-col rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6">
                    <item.icon className="text-[var(--primary)]" size={28} />
                    <p className="mt-6 text-xs font-bold tracking-[0.18em] uppercase opacity-70">{item.label}</p>
                    <h3 className="mt-2 text-xl leading-snug font-bold [overflow-wrap:anywhere]">{item.value}</h3>
                    <p className="mt-3 text-lg font-semibold text-[var(--primary)] [overflow-wrap:anywhere]">{item.detail}</p>
                    <p className="mt-1 text-sm opacity-70 [overflow-wrap:anywhere]">{item.meta}</p>
                    <p className="mt-auto pt-5 text-sm leading-relaxed opacity-75">{item.note}</p>
                  </article>
                ))}
              </div>
            ) : (
              <div className="mt-10 overflow-x-auto rounded-3xl border border-[var(--line)] bg-[var(--surface)]">
                <table className="w-full min-w-[720px] border-collapse text-left">
                  <thead><tr className="border-b border-[var(--line)] text-xs tracking-[0.16em] uppercase"><th className="px-5 py-4">Butir</th><th className="px-5 py-4">Bukti</th><th className="px-5 py-4">Nilai</th><th className="px-5 py-4">Catatan</th></tr></thead>
                  <tbody>
                    {evidence.map((item) => (
                      <tr key={item.label} className="border-b border-[var(--line)] last:border-0"><td className="px-5 py-5 font-bold">{item.label}</td><td className="px-5 py-5 font-semibold [overflow-wrap:anywhere]">{item.value}</td><td className="px-5 py-5">{item.detail}<span className="block text-sm opacity-70">{item.meta}</span></td><td className="px-5 py-5 text-sm opacity-80">{item.note}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="mt-6 rounded-3xl border border-[var(--line)] bg-[var(--gold-soft)] p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="font-bold">Ringkasan bukti terpadu</p><p className="mt-1 max-w-3xl leading-relaxed">Pemeriksaan RVCI mencocokkan hash model penelitian. Hasil Ollama dan uji teks lokal berasal dari catatan demo.</p></div><Cpu size={30} className="text-[var(--primary)]" /></div>
              {showDetail && <p className="mt-4 border-t border-[var(--line)] pt-4 leading-relaxed">Integritas model 397.808.160 byte terverifikasi. Simulasi menampilkan UNKNOWN tanpa masukan. Kemampuan menjawab berdasarkan teks lokal belum terverifikasi melalui demo ini.</p>}
              <button type="button" onClick={() => setShowDetail(!showDetail)} aria-expanded={showDetail} className="mt-4 rounded-full bg-[var(--primary)] px-4 py-2 text-sm font-bold text-white">{showDetail ? "Sembunyikan ringkasan" : "Lihat ringkasan lengkap"}</button>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <SectionHeading no="03" eyebrow="Cara kerja Tanya Wijoyo" title="Jawabannya mengikuti teks yang ada." copy="Dua kondisi ini menunjukkan batas dan cara kerja yang sama." />
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            <article className="rounded-3xl border border-[var(--line)] bg-[var(--danger-soft)] p-6 sm:p-8">
              <span className="inline-flex rounded-full bg-[var(--surface)] px-3 py-1 text-xs font-bold tracking-widest uppercase">Tanpa teks</span>
              <h3 className="font-display mt-5 text-4xl font-semibold">Jawab: UNKNOWN</h3>
              <p className="mt-4 text-lg leading-relaxed">Tanpa masukan, simulasi menampilkan UNKNOWN.</p>
              <p className="mt-6 border-t border-[var(--line)] pt-4 text-sm leading-relaxed text-[var(--muted)]">Tidak ada sumber yang dipakai untuk membuat jawaban.</p>
            </article>
            <article className="rounded-3xl border-2 border-[var(--primary)] bg-[var(--teal-soft)] p-6 sm:p-8">
              <span className="inline-flex rounded-full bg-[var(--surface)] px-3 py-1 text-xs font-bold tracking-widest uppercase">Dengan teks local</span>
              <h3 className="font-display mt-5 text-4xl font-semibold">Jawaban berbasis referensi — catatan uji</h3>
              <p className="mt-4 text-lg leading-relaxed">Catatan uji sebelumnya melaporkan jawaban berdasarkan teks lokal, termasuk TCP 5100.</p>
              <p className="mt-6 border-t border-[var(--line)] pt-4 text-sm leading-relaxed text-[var(--muted)]">Catatan tersebut belum diverifikasi melalui demo.</p>
            </article>
          </div>
          <div className="mt-4 flex flex-col items-start gap-3 rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <p className="max-w-3xl text-lg font-semibold">Simulasi ini mengulang masukan; belum menguji kemampuan menjawab berbasis referensi.</p>
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--surface-2)] px-3 py-2 text-sm font-bold"><ShieldCheck size={18} className="text-[var(--primary)]" /> Batas dijaga</span>
          </div>
        </section>
        <section className="mx-auto max-w-6xl px-4 py-12"><h2 className="text-2xl font-bold">Arah pengembangan</h2><p className="mt-3">Tahap 1: demonstrasi gratis. Tahap 2: opsi API Key pribadi melalui integrasi yang diotorisasi. Tahap 3: penggunaan mandiri dengan runtime lokal. Tahapan ini merupakan rencana, bukan layanan yang telah tersedia.</p></section>
      </main>

      <footer className="border-t border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div><p className="font-display text-2xl font-semibold">WIJOYO TRUST HOUSE — Pemecah Batu</p><p className="mt-2 max-w-2xl leading-relaxed text-[var(--muted)]">Demonstrasi publik. Aset privat tidak disertakan.</p></div>
            <a href="#atas" className="shrink-0 rounded-full border border-[var(--line)] px-4 py-2 text-sm font-bold">Kembali ke atas ↑</a>
          </div>
          <p className="mt-8 border-t border-[var(--line)] pt-5 text-sm text-[var(--muted)]">Wakaf Ilmu • Transparansi dan pembuktian</p>
        </div>
      </footer>
    </div>
  );
}
