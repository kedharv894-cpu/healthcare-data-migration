
import { useState } from "react";
import "./App.css";

function App() {
  const [file, setFile] = useState<File | null>(null);

  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) return;

    if (!selectedFile.name.toLowerCase().endsWith(".csv")) {
      alert("Please select a CSV file.");
      event.target.value = "";
      return;
    }

    setFile(selectedFile);
  };

  return (
    <div className="app">
      <header className="header">
        <h1>Healthcare Data Migration</h1>
        <p>Legacy patient data migration platform</p>
      </header>

      <main className="container">
        <section className="upload-card">
          <h2>Upload Patient Records</h2>
          <p>Select a CSV file containing legacy patient data.</p>

          <input
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileChange}
          />

          {file && (
            <div className="file-info">
              <h3>Selected File</h3>
              <p>{file.name}</p>
              <p>{(file.size / 1024).toFixed(2)} KB</p>
            </div>
          )}

          <button disabled={!file}>
            Start Migration
          </button>
        </section>

        <section className="status-card">
          <h2>Migration Status</h2>
          <p>Status: Not Started</p>
          <p>Total Records: 0</p>
          <p>Successful Records: 0</p>
          <p>Failed Records: 0</p>
        </section>
      </main>
    </div>
  );
}

export default App;
