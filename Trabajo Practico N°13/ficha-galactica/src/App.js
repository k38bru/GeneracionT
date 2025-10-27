import React, { useEffect, useState } from "react";


const SWAPI_PEOPLE_PAGE1 = "https://swapi.dev/api/people/?page=1";

export default function App() {
  const [peopleList, setPeopleList] = useState([]); // {name, url}
  const [loadingPeople, setLoadingPeople] = useState(true);
  const [selectedUrl, setSelectedUrl] = useState("");
  const [character, setCharacter] = useState(null); // full character data
  const [loadingCharacter, setLoadingCharacter] = useState(false);
  const [homeworldName, setHomeworldName] = useState(null);
  const [form, setForm] = useState({ apodo: "", favorito: false });
  const [savedFicha, setSavedFicha] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    setLoadingPeople(true);
    fetch(SWAPI_PEOPLE_PAGE1)
      .then((r) => r.json())
      .then((data) => {
        if (!mounted) return;
        const list = data.results.map((p) => ({ name: p.name, url: p.url }));
        setPeopleList(list);
        if (list.length > 0) setSelectedUrl(list[0].url);
      })
      .catch((e) => {
        console.error(e);
        setError("No se pudo cargar la lista de personajes.");
      })
      .finally(() => mounted && setLoadingPeople(false));
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!selectedUrl) {
      setCharacter(null);
      setHomeworldName(null);
      return;
    }
    let mounted = true;
    setLoadingCharacter(true);
    setCharacter(null);
    setHomeworldName(null);
    fetch(selectedUrl)
      .then((r) => r.json())
      .then((data) => {
        if (!mounted) return;
        setCharacter(data);
        if (data.homeworld) {
          fetch(data.homeworld)
            .then((r) => r.json())
            .then((hw) => mounted && setHomeworldName(hw.name))
            .catch(() => mounted && setHomeworldName("Desconocido"));
        }
      })
      .catch((e) => {
        console.error(e);
        setError("Error al cargar los datos del personaje.");
      })
      .finally(() => mounted && setLoadingCharacter(false));
    return () => { mounted = false; };
  }, [selectedUrl]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("ficha_galactica");
      if (raw) setSavedFicha(JSON.parse(raw));
    } catch (e) {
      console.warn("No se pudo leer localStorage:", e);
    }
  }, []);

  const handleSave = () => {
    setError("");
    if (!form.apodo || form.apodo.trim().length < 2) {
      setError("El Apodo debe tener al menos 2 caracteres.");
      return;
    }
    if (!character) {
      setError("No hay personaje seleccionado para guardar.");
      return;
    }
    const ficha = {
      personaje: {
        name: character.name,
        height: character.height,
        birth_year: character.birth_year,
        url: selectedUrl,
      },
      homeworld: homeworldName || null,
      apodo: form.apodo.trim(),
      favorito: !!form.favorito,
      guardadoEn: new Date().toISOString(),
    };
    try {
      localStorage.setItem("ficha_galactica", JSON.stringify(ficha));
      setSavedFicha(ficha);
    } catch (e) {
      console.error("Error guardando en localStorage", e);
      setError("No se pudo guardar la ficha (localStorage).");
    }
  };

  const handleResetSaved = () => {
    localStorage.removeItem("ficha_galactica");
    setSavedFicha(null);
  };

  return (
    <div style={styles.container}>
      <h1>Ficha Galáctica — Star Wars (SWAPI)</h1>

      {/* Select de personajes */}
      <section style={styles.section}>
        <label>Seleccione personaje:</label>
        {loadingPeople ? (
          <div>Loading personajes...</div>
        ) : (
          <select
            value={selectedUrl}
            onChange={(e) => setSelectedUrl(e.target.value)}
            style={styles.select}
          >
            {peopleList.map((p) => (
              <option key={p.url} value={p.url}>
                {p.name}
              </option>
            ))}
          </select>
        )}
      </section>

      <section style={styles.section}>
        <h3>Vista previa</h3>
        {loadingCharacter ? (
          <div>Loading personaje...</div>
        ) : character ? (
          <div style={styles.card}>
            <p><strong>Nombre:</strong> {character.name}</p>
            <p><strong>Altura:</strong> {character.height} cm</p>
            <p><strong>Año de nacimiento:</strong> {character.birth_year}</p>
            <p><strong>Planeta:</strong> {homeworldName ?? "—"}</p>
          </div>
        ) : (
          <div>No hay personaje seleccionado.</div>
        )}
      </section>

      {/* Formulario */}
      <section style={styles.section}>
        <h3>Formulario</h3>
        <div style={styles.formRow}>
          <label>Apodo en tu ficha:</label>
          <input
            type="text"
            value={form.apodo}
            onChange={(e) => setForm((s) => ({ ...s, apodo: e.target.value }))}
            placeholder="Ej: El Mandaloriano"
            style={styles.input}
          />
        </div>
        <div style={styles.formRow}>
          <label>
            <input
              type="checkbox"
              checked={form.favorito}
              onChange={(e) => setForm((s) => ({ ...s, favorito: e.target.checked }))}
            />{" "}
            ¿Es tu favorito?
          </label>
        </div>
        <div style={styles.buttons}>
          <button onClick={handleSave} style={styles.button}>Guardar ficha</button>
          <button onClick={handleResetSaved} style={{ ...styles.button, marginLeft: 8 }}>Borrar ficha guardada</button>
        </div>
        {error && <div style={styles.error}>{error}</div>}
      </section>

      <section style={styles.section}>
        <h3>Resumen de la ficha guardada</h3>
        {savedFicha ? (
          <div style={styles.card}>
            <p><strong>Personaje:</strong> {savedFicha.personaje.name}</p>
            <p><strong>Altura:</strong> {savedFicha.personaje.height} cm</p>
            <p><strong>Año de nacimiento:</strong> {savedFicha.personaje.birth_year}</p>
            <p><strong>Planeta:</strong> {savedFicha.homeworld ?? "—"}</p>
            <p><strong>Apodo:</strong> {savedFicha.apodo}</p>
            <p><strong>Favorito:</strong> {savedFicha.favorito ? "Sí" : "No"}</p>
            <p style={{ fontSize: 12, color: "#666" }}>Guardado: {new Date(savedFicha.guardadoEn).toLocaleString()}</p>
          </div>
        ) : (
          <div>No hay ficha guardada aún.</div>
        )}
      </section>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: 720,
    margin: "28px auto",
    padding: 16,
    fontFamily: "Inter, Roboto, Arial, sans-serif",
  },
  section: {
    marginBottom: 18,
  },
  select: {
    display: "block",
    marginTop: 8,
    padding: "8px 10px",
    fontSize: 16,
  },
  card: {
    border: "1px solid #ddd",
    padding: 12,
    borderRadius: 8,
    background: "#fafafa",
  },
  formRow: {
    marginTop: 8,
    marginBottom: 8,
  },
  input: {
    display: "block",
    marginTop: 6,
    padding: "8px 10px",
    fontSize: 16,
    width: "100%",
    boxSizing: "border-box",
  },
  buttons: {
    marginTop: 10,
  },
  button: {
    padding: "8px 14px",
    borderRadius: 6,
    border: "1px solid #2d6cdf",
    background: "#2d6cdf",
    color: "#fff",
    cursor: "pointer",
  },
  error: {
    marginTop: 8,
    color: "crimson",
  },
};
