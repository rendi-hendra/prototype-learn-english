# Prototype Learn English (AI Tutor)

Proyek ini adalah purwarupa aplikasi pembelajaran bahasa Inggris (AI English Tutor) berbasis AI. Aplikasi ini dapat menerjemahkan teks masukan dari pengguna, mendeteksi instruksi tambahan untuk memberikan analisis tata bahasa (grammar), dan memvisualisasikan struktur kalimat menggunakan diagram pohon sintaksis (*dependency tree*).

---

## 🛠️ Teknologi yang Digunakan

### Backend
*   **FastAPI**: Framework web berkinerja tinggi untuk membangun API.
*   **spaCy**: Pustaka pemrosesan bahasa alami (NLP) untuk menganalisis tata bahasa dan menghasilkan visualisasi dependensi kata (*dependency tree*).
*   **LangChain**: Integrasi model bahasa untuk fallback model Ollama.
*   **HTTPX**: Klien HTTP untuk pemanggilan REST API Google Gemini/Gemma secara asinkron.
*   **Pytest**: Framework pengujian unit (*unit testing*).

### Frontend
*   **React (Vite)**: Pustaka frontend untuk membangun antarmuka pengguna yang responsif.
*   **TailwindCSS**: Kerangka kerja CSS untuk desain premium bertema gelap (*dark mode*).
*   **Lucide React**: Ikon antarmuka modern.

---

## 📁 Struktur Proyek

```text
proto-learn-english/
├── backend/
│   ├── app/
│   │   ├── core/         # Konfigurasi aplikasi
│   │   ├── schemas/      # Model data (Pydantic)
│   │   ├── services/     # Layanan logika bisnis (LLM, spaCy)
│   │   └── main.py       # Entrypoint FastAPI
│   ├── tests/            # Unit Testing
│   ├── .venv/            # Virtual Environment Python
│   ├── .env              # Konfigurasi Environment Variables
│   └── run.py            # Script untuk menjalankan backend
├── frontend/
│   ├── src/              # Source code React
│   │   ├── components/   # Komponen UI dasar (Radix/Shadcn)
│   │   └── App.jsx       # Logika utama aplikasi frontend
│   └── package.json      # Dependensi Node.js
└── README.md             # Dokumentasi proyek
```

---

## 🚀 Cara Menjalankan Aplikasi

### 1. Prasyarat
Pastikan Anda sudah menginstal:
*   [Python 3.10+](https://www.python.org/)
*   [Node.js (v18+)](https://nodejs.org/)
*   [Ollama](https://ollama.com/) (Opsional - jika ingin menggunakan model lokal seperti Qwen)

---

### 2. Konfigurasi Backend

1.  Buka terminal di direktori `./backend`.
2.  Aktifkan virtual environment Anda:
    *   **Windows (PowerShell)**:
        ```powershell
        .venv\Scripts\Activate.ps1
        ```
    *   **Mac/Linux**:
        ```bash
        source .venv/bin/activate
        ```
3.  Pastikan semua dependensi terinstal:
    ```bash
    pip install -r requirements.txt
    ```
4.  Buat berkas `.env` di dalam folder `backend/` dan tambahkan kunci API Google Gemini Anda:
    ```env
    GOOGLE_API_KEY=KUNCI_API_GEMINI_ANDA
    ```
5.  Jalankan server backend:
    *   **Menggunakan interpreter virtual environment secara langsung**:
        ```powershell
        .\.venv\Scripts\python run.py
        ```
    *   **Atau jika virtual environment sudah diaktifkan**:
        ```bash
        python run.py
        ```
    Backend akan berjalan secara default di `http://127.0.0.1:8000`.

---

### 3. Konfigurasi Frontend

1.  Buka terminal baru di direktori `./frontend`.
2.  Instal seluruh paket dependensi Node.js:
    ```bash
    npm install
    ```
3.  Jalankan server pengembangan frontend:
    ```bash
    npm run dev
    ```
    Frontend biasanya akan dapat diakses di `http://localhost:5173` (atau port lain yang tertera di terminal).

---

## ✨ Fitur-Fitur Utama & Perbaikan Terkini

### 1. **Dinamis Model Selection**
Aplikasi mendukung peralihan model secara *real-time* dari antarmuka pengguna:
*   **Google Gemini (Gemini 2.5 Flash)**
*   **Gemma 4-26B A4B IT & Gemma 4-31B IT**
*   **Ollama (Qwen 2.5)**

### 2. **Auto-Thinking Config untuk Gemma**
Khusus untuk model **Gemma 4-26B** dan **Gemma 4-31B**, backend akan secara otomatis menambahkan konfigurasi parameter:
```json
"thinkingConfig": {
    "thinkingLevel": "minimal"
}
```
ke dalam payload permintaan untuk memastikan model berjalan dengan mode berpikir (*thinking*) yang minimal dan efisien.

### 3. **Pemuatan Berdasarkan Instruksi Tambahan (Conditional spaCy)**
Aplikasi sekarang lebih efisien dan meminimalkan distraksi visual:
*   **Terjemahan Biasa**: Jika pengguna hanya memasukkan kalimat biasa (misal: *"Berapa harga tiket pesawat?"*), sistem hanya akan menampilkan teks terjemahannya saja secara instan.
*   **Analisis Mendalam**: Jika pengguna menambahkan kata kunci instruksi (seperti *"jelaskan"*, *"detail"*, *"grammar"*, *"pohon"*, *"analisis"*), frontend akan secara otomatis memicu pemanggilan API `analyzer` dan `visualize` (spaCy) untuk menampilkan detail tata bahasa beserta pohon sintaksis dependensinya.

### 4. **Pembersihan UI Streaming**
Tampilan gelembung pesan loading ganda telah diperbaiki. Saat model melakukan *streaming* hasil terjemahan, hanya ada satu indikator pemuatan teks dinamis di dalam satu kotak dialog pesan tanpa adanya duplikasi gelembung loading di bawahnya.

---

## 🧪 Menjalankan Unit Testing

Untuk memastikan semua fungsionalitas backend berjalan tanpa kendala, Anda dapat menjalankan unit testing menggunakan `pytest` dengan perintah berikut:

1.  Pastikan berada di direktori akar proyek (`proto-learn-english`).
2.  Jalankan perintah berikut melalui terminal:
    ```powershell
    .\backend\.venv\Scripts\python -m pytest -v backend/tests/test_llm_service.py
    ```

Unit testing tersebut menguji:
*   Kesesuaian model yang tersedia di backend.
*   Struktur *payload* REST API Gemini (tanpa thinkingConfig).
*   Struktur *payload* REST API Gemma (dengan thinkingConfig minimal).
*   Streaming terjemahan model Google.
*   Integrasi model lokal Ollama (baik synchronous maupun streaming).
