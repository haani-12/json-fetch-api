(() => {
    const idInput = document.getElementById('employe-id');
    const nameInput = document.getElementById('employe-name');
    const desiInput = document.getElementById('employe-desi');
    const result = document.getElementById('result');

    const btnGet = document.getElementById('btn-get');
    const btnPost = document.getElementById('btn-post');
    const btnRead = document.getElementById('btn-read');
    const btnDelete = document.getElementById('btn-delete');
    const btnUpdate = document.getElementById('btn-update');

    const apiPort = '3000';
    const baseUrl = window.location.port === apiPort
        ? `${window.location.origin}/api/employees`
        : `${window.location.protocol}//${window.location.hostname}:${apiPort}/api/employees`;

    function writeOutput(obj) {
        try {
            result.textContent = typeof obj === 'string' ? obj : JSON.stringify(obj, null, 2);
        } catch (_) {
            result.textContent = String(obj);
        }
    }

    function getPayload() {
        const id = Number(idInput.value);
        const name = nameInput.value.trim();
        const designation = desiInput.value.trim();
        return { id, name, designation };
    }

    async function pingApi() {
        try {
            const res = await fetch(baseUrl);
            if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
            const data = await res.json();
            writeOutput({ api: 'ok', count: Array.isArray(data) ? data.length : 'n/a', baseUrl });
        } catch (err) {
            writeOutput(`API not reachable at ${baseUrl}. Make sure the server is running (npm start). Error: ${err}`);
        }
    }

    async function fetchByIdAndPopulate(id) {
        try {
            const res = await fetch(`${baseUrl}/${id}`);
            if (!res.ok) {
                const msg = await res.text();
                throw new Error(msg || `${res.status} ${res.statusText}`);
            }
            const data = await res.json();
            nameInput.value = data.name || '';
            desiInput.value = data.designation || '';
            writeOutput(data);
        } catch (err) {
            writeOutput(`Get failed: ${err}`);
        }
    }

    document.getElementById('employee-form')?.addEventListener('submit', (e) => e.preventDefault());

    btnGet?.addEventListener('click', async () => {
        const { id } = getPayload();
        if (!id) return writeOutput('Please enter a numeric id for Get');
        fetchByIdAndPopulate(id);
    });

    btnPost?.addEventListener('click', async () => {
        const { id, name, designation } = getPayload();
        if (!id || !name || !designation) return writeOutput('Post requires id, name, designation');
        try {
            const res = await fetch(baseUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, name, designation })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || res.statusText);
            writeOutput(data);
        } catch (err) {
            writeOutput(`Post failed: ${err}`);
        }
    });

    btnRead?.addEventListener('click', async () => {
        const { id } = getPayload();
        if (!id) return writeOutput('Please enter a numeric id for Read');
        try {
            const res = await fetch(`${baseUrl}/${id}/read`);
            if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
            const data = await res.json();
            writeOutput(data);
        } catch (err) {
            writeOutput(`Read failed: ${err}`);
        }
    });

    btnDelete?.addEventListener('click', async () => {
        const { id } = getPayload();
        if (!id) return writeOutput('Please enter a numeric id for Delete');
        try {
            const res = await fetch(`${baseUrl}/${id}`, { method: 'DELETE' });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || res.statusText);
            writeOutput({ deleted: data });
        } catch (err) {
            writeOutput(`Delete failed: ${err}`);
        }
    });

    btnUpdate?.addEventListener('click', async () => {
        const { id, name, designation } = getPayload();
        if (!id || !name || !designation) return writeOutput('Update requires id, name, designation');
        try {
            const res = await fetch(`${baseUrl}/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, designation })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || res.statusText);
            writeOutput(data);
        } catch (err) {
            writeOutput(`Update failed: ${err}`);
        }
    });

    // On load, ping API to help troubleshoot connectivity
    window.addEventListener('load', pingApi);

    // Auto-fetch when user presses Enter in the ID field
    idInput?.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') {
            const id = Number(idInput.value);
            if (id) fetchByIdAndPopulate(id);
        }
    });

    // Auto-fetch when ID field loses focus (only if other fields are empty to avoid overwriting edits)
    idInput?.addEventListener('blur', () => {
        const id = Number(idInput.value);
        const nameEmpty = nameInput.value.trim() === '';
        const desiEmpty = desiInput.value.trim() === '';
        if (id && (nameEmpty && desiEmpty)) {
            fetchByIdAndPopulate(id);
        }
    });
})();


