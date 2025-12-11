function get(key) {
    return JSON.parse(localStorage.getItem(key)) || [];
}

function save(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

document.getElementById("formParticipante")?.addEventListener("submit", e => {
    e.preventDefault();

    const correo = pCorreo.value.toLowerCase();
    const participantes = get("participantes");

    if (participantes.find(x => x.correo === correo)) {
        alert("El correo ya está registrado");
        return;
    }

    participantes.push({
        correo,
        nombre: pNombre.value,
        apellido: pApellido.value,
        campo1: pCampo1.value,
        campo2: pCampo2.value,
        voto: null
    });

    save("participantes", participantes);

    alert("Participante agregado");
    e.target.reset();
});

document.getElementById("formCargo")?.addEventListener("submit", e => {
    e.preventDefault();

    const cargos = get("cargos");

    cargos.push({
        cargo: cargo.value,
        opciones: opciones.value.split(",").map(x => x.trim())
    });

    save("cargos", cargos);

    alert("Cargo o pregunta agregada");
    e.target.reset();
});

function mostrarEnlaces() {
    const lista = document.getElementById("listaEnlaces");
    lista.innerHTML = "";

    const participantes = get("participantes");

    participantes.forEach(p => {
        const li = document.createElement("li");
        li.textContent = `https://tudominio.com/votar.html?correo=${encodeURIComponent(p.correo)}`;
        lista.appendChild(li);
    });
}

function cargarFormularioVoto() {
    const params = new URLSearchParams(location.search);
    const correo = params.get("correo");

    const participantes = get("participantes");
    const p = participantes.find(x => x.correo === correo);

    if (!p) {
        document.body.innerHTML = "<div class='container'><h1>Acceso Denegado</h1><p class='mensaje'>El correo no está registrado.</p></div>";
        return;
    }

    if (p.voto) {
        document.body.innerHTML = "<div class='container'><h1>Ya votaste</h1><p class='mensaje'>Este correo ya registró su voto.</p></div>";
        return;
    }

    document.getElementById("usuario").textContent = `Votando como: ${p.correo}`;

    const cargos = get("cargos");
    const form = document.getElementById("formVoto");

    cargos.forEach((c, i) => {
        const div = document.createElement("div");
        div.className = "bloque-pregunta";

        const titulo = document.createElement("h3");
        titulo.textContent = c.cargo;

        div.appendChild(titulo);

        c.opciones.forEach(op => {
            const label = document.createElement("label");
            const radio = document.createElement("input");

            radio.type = "radio";
            radio.name = "pregunta" + i;
            radio.value = op;

            label.appendChild(radio);
            label.append(" " + op);

            div.appendChild(label);
        });

        form.appendChild(div);
    });

    const btn = document.createElement("button");
    btn.textContent = "Enviar Voto";
    form.appendChild(btn);

    form.addEventListener("submit", e => {
        e.preventDefault();

        const respuestas = {};
        cargos.forEach((c, i) => {
            const seleccionado = form.querySelector(`input[name='pregunta${i}']:checked`);
            respuestas[c.cargo] = seleccionado ? seleccionado.value : "No respondió";
        });

        p.voto = respuestas;
        save("participantes", participantes);

        document.body.innerHTML = "<div class='container'><h1>Gracias por votar</h1><p class='mensaje'>Tu voto ha sido registrado.</p></div>";
    });
}

function generarReporte() {
    const participantes = get("participantes");
    const cargos = get("cargos");

    let texto = "";

    cargos.forEach(c => {
        texto += `\n=== ${c.cargo} ===\n`;
        const conteo = {};

        c.opciones.forEach(op => conteo[op] = 0);

        participantes.forEach(p => {
            if (p.voto && p.voto[c.cargo]) {
                conteo[p.voto[c.cargo]]++;
            }
        });

        Object.keys(conteo).forEach(op => {
            texto += `${op}: ${conteo[op]}\n`;
        });
    });

    document.getElementById("reporte").textContent = texto;
}
