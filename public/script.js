// State
let currentBlends = [];
let currentFile = null;

// DOM Elements
const uploadBox = document.getElementById('uploadBox');
const fileInput = document.getElementById('fileInput');
const uploadBtn = document.getElementById('uploadBtn');
const previewSection = document.getElementById('previewSection');
const blendsPreview = document.getElementById('blendsPreview');
const createBlendsBtn = document.getElementById('createBlendsBtn');
const dryRunCheckbox = document.getElementById('dryRunCheckbox');
const progressSection = document.getElementById('progressSection');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const progressLog = document.getElementById('progressLog');
const testConnectionBtn = document.getElementById('testConnectionBtn');

// Delete elements
const startIdInput = document.getElementById('startIdInput');
const endIdInput = document.getElementById('endIdInput');
const deleteBlendsBtn = document.getElementById('deleteBlendsBtn');
const deleteDryRunCheckbox = document.getElementById('deleteDryRunCheckbox');
const deleteProgressSection = document.getElementById('deleteProgressSection');
const deleteProgressFill = document.getElementById('deleteProgressFill');
const deleteProgressText = document.getElementById('deleteProgressText');
const deleteProgressLog = document.getElementById('deleteProgressLog');

// Logs elements
const refreshLogsBtn = document.getElementById('refreshLogsBtn');
const successLog = document.getElementById('successLog');
const errorLog = document.getElementById('errorLog');

// Modal
const resultsModal = document.getElementById('resultsModal');
const modalTitle = document.getElementById('modalTitle');
const modalStats = document.getElementById('modalStats');
const closeModalBtn = document.getElementById('closeModalBtn');

// Utility Functions
function showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <span>${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}</span>
        <span>${message}</span>
    `;
    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 5000);
}

function showModal(title, stats) {
    modalTitle.textContent = title;
    modalStats.innerHTML = `
        <div style="display: grid; gap: 10px;">
            <div><strong>Total:</strong> ${stats.total}</div>
            <div style="color: var(--success);"><strong>Success:</strong> ${stats.success}</div>
            <div style="color: var(--danger);"><strong>Failed:</strong> ${stats.failed}</div>
            ${stats.dryRun ? '<div style="color: var(--warning);"><strong>Dry Run Mode</strong></div>' : ''}
        </div>
    `;
    resultsModal.classList.add('active');
}

closeModalBtn.addEventListener('click', () => {
    resultsModal.classList.remove('active');
});

// Tab Navigation
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;

        // Update active tab button
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Update active tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${tab}-tab`).classList.add('active');

        // Load logs if switching to logs tab
        if (tab === 'logs') {
            loadLogs();
        }
    });
});

// File Upload
uploadBox.addEventListener('click', () => {
    fileInput.click();
});

uploadBox.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadBox.classList.add('drag-over');
});

uploadBox.addEventListener('dragleave', () => {
    uploadBox.classList.remove('drag-over');
});

uploadBox.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadBox.classList.remove('drag-over');

    const files = e.dataTransfer.files;
    if (files.length > 0) {
        handleFileSelect(files[0]);
    }
});

fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleFileSelect(e.target.files[0]);
    }
});

function handleFileSelect(file) {
    if (!file.name.endsWith('.csv')) {
        showToast('Please select a CSV file', 'error');
        return;
    }

    currentFile = file;
    uploadBox.querySelector('h3').textContent = `Selected: ${file.name}`;
    uploadBtn.style.display = 'block';
}

uploadBtn.addEventListener('click', async () => {
    if (!currentFile) return;

    uploadBtn.disabled = true;
    uploadBtn.textContent = 'Uploading...';

    const formData = new FormData();
    formData.append('csvFile', currentFile);

    try {
        const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (data.success) {
            currentBlends = data.blends;
            displayPreview(data);
            showToast('CSV uploaded successfully!', 'success');
        } else {
            showToast(data.error, 'error');
        }
    } catch (error) {
        showToast('Failed to upload CSV: ' + error.message, 'error');
    } finally {
        uploadBtn.disabled = false;
        uploadBtn.textContent = 'Upload & Preview';
    }
});

function displayPreview(data) {
    document.getElementById('totalBlends').textContent = data.stats.total;
    document.getElementById('validBlends').textContent = data.stats.valid;
    document.getElementById('invalidBlends').textContent = data.stats.invalid;

    blendsPreview.innerHTML = '';

    data.blends.forEach((blend, index) => {
        const validation = data.validation[index];
        const card = document.createElement('div');
        card.className = `blend-card ${!validation.valid ? 'invalid' : ''}`;

        let ingredients = [];
        let rolls = [];
        try {
            ingredients = JSON.parse(blend.ingredients);
            rolls = JSON.parse(blend.rolls);
        } catch (e) {}

        card.innerHTML = `
            <div class="blend-name">${blend.name}</div>
            <div class="blend-details">
                <div><strong>Collection:</strong> ${blend.collection_name}</div>
                <div><strong>Ingredients:</strong> ${ingredients.length}</div>
                <div><strong>Outcomes:</strong> ${rolls.length}</div>
                ${blend.category ? `<div><strong>Category:</strong> ${blend.category}</div>` : ''}
            </div>
            ${!validation.valid ? `<div class="blend-error">Invalid: ${validation.errors.join(', ')}</div>` : ''}
        `;

        blendsPreview.appendChild(card);
    });

    previewSection.style.display = 'block';
}

// Create Blends
createBlendsBtn.addEventListener('click', async () => {
    if (currentBlends.length === 0) return;

    const dryRun = dryRunCheckbox.checked;
    const validBlends = currentBlends.filter((_, idx) =>
        document.querySelectorAll('.blend-card')[idx].className.includes('invalid') === false
    );

    if (validBlends.length === 0) {
        showToast('No valid blends to create', 'error');
        return;
    }

    if (!dryRun) {
        const confirmed = confirm(`Create ${validBlends.length} blends? This will execute real transactions.`);
        if (!confirmed) return;
    }

    previewSection.style.display = 'none';
    progressSection.style.display = 'block';
    progressLog.innerHTML = '';
    progressFill.style.width = '0%';
    progressText.textContent = `0 / ${validBlends.length}`;

    try {
        const response = await fetch('/api/create', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ blends: validBlends, dryRun })
        });

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value);
            const lines = chunk.split('\n');

            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    const data = JSON.parse(line.slice(6));
                    handleProgressUpdate(data);
                }
            }
        }
    } catch (error) {
        showToast('Operation failed: ' + error.message, 'error');
        progressSection.style.display = 'none';
        previewSection.style.display = 'block';
    }
});

function handleProgressUpdate(data) {
    switch (data.type) {
        case 'info':
        case 'success':
            addLogEntry(data.message, data.type);
            break;

        case 'error':
            addLogEntry(data.message, 'error');
            break;

        case 'progress':
            const percent = (data.current / data.total) * 100;
            progressFill.style.width = percent + '%';
            progressText.textContent = `${data.current} / ${data.total}`;
            break;

        case 'blend-success':
            addLogEntry(`✅ Created "${data.blendName}" - TX: ${data.transactionId}`, 'success');
            break;

        case 'blend-error':
            addLogEntry(`❌ Failed "${data.blendName}": ${data.error}`, 'error');
            break;

        case 'retry':
            addLogEntry(`🔄 Retrying "${data.blendName}" (${data.attempt}/${data.maxAttempts})`, 'info');
            break;

        case 'complete':
            progressFill.style.width = '100%';
            showModal('Blend Creation Complete', data.stats);
            setTimeout(() => {
                progressSection.style.display = 'none';
                previewSection.style.display = 'block';
            }, 2000);
            break;
    }
}

function addLogEntry(message, type) {
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    entry.textContent = message;
    progressLog.appendChild(entry);
    progressLog.scrollTop = progressLog.scrollHeight;
}

// Delete Blends
deleteBlendsBtn.addEventListener('click', async () => {
    const startId = parseInt(startIdInput.value);
    const endId = parseInt(endIdInput.value);
    const dryRun = deleteDryRunCheckbox.checked;

    if (!startId || !endId) {
        showToast('Please enter start and end IDs', 'error');
        return;
    }

    if (startId > endId) {
        showToast('Start ID must be less than or equal to end ID', 'error');
        return;
    }

    const count = endId - startId + 1;

    if (!dryRun) {
        const confirmed = confirm(`⚠️ DELETE ${count} blends (IDs ${startId} to ${endId})?\n\nThis action CANNOT be undone!`);
        if (!confirmed) return;
    }

    deleteProgressSection.style.display = 'block';
    deleteProgressLog.innerHTML = '';
    deleteProgressFill.style.width = '0%';
    deleteProgressText.textContent = `0 / ${count}`;
    deleteBlendsBtn.disabled = true;

    try {
        const response = await fetch('/api/delete', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ startId, endId, dryRun })
        });

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value);
            const lines = chunk.split('\n');

            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    const data = JSON.parse(line.slice(6));
                    handleDeleteProgressUpdate(data);
                }
            }
        }
    } catch (error) {
        showToast('Operation failed: ' + error.message, 'error');
    } finally {
        deleteBlendsBtn.disabled = false;
    }
});

function handleDeleteProgressUpdate(data) {
    switch (data.type) {
        case 'info':
        case 'success':
            addDeleteLogEntry(data.message, data.type);
            break;

        case 'error':
            addDeleteLogEntry(data.message, 'error');
            break;

        case 'progress':
            const percent = (data.current / data.total) * 100;
            deleteProgressFill.style.width = percent + '%';
            deleteProgressText.textContent = `${data.current} / ${data.total}`;
            break;

        case 'blend-success':
            addDeleteLogEntry(`✅ Deleted blend #${data.blendId} - TX: ${data.transactionId}`, 'success');
            break;

        case 'blend-error':
            addDeleteLogEntry(`❌ Failed to delete blend #${data.blendId}: ${data.error}`, 'error');
            break;

        case 'complete':
            deleteProgressFill.style.width = '100%';
            showModal('Blend Deletion Complete', data.stats);
            setTimeout(() => {
                deleteProgressSection.style.display = 'none';
            }, 2000);
            break;
    }
}

function addDeleteLogEntry(message, type) {
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    entry.textContent = message;
    deleteProgressLog.appendChild(entry);
    deleteProgressLog.scrollTop = deleteProgressLog.scrollHeight;
}

// Test Connection
testConnectionBtn.addEventListener('click', async () => {
    testConnectionBtn.disabled = true;
    testConnectionBtn.textContent = 'Testing...';

    try {
        const response = await fetch('/api/test');
        const data = await response.json();

        if (data.success) {
            showToast(`Connected to WAX! Account: ${data.data.account}`, 'success');
        } else {
            showToast(`Connection failed: ${data.error}`, 'error');
        }
    } catch (error) {
        showToast('Connection test failed: ' + error.message, 'error');
    } finally {
        testConnectionBtn.disabled = false;
        testConnectionBtn.textContent = 'Test Connection';
    }
});

// Logs
refreshLogsBtn.addEventListener('click', loadLogs);

async function loadLogs() {
    successLog.textContent = 'Loading...';
    errorLog.textContent = 'Loading...';

    try {
        const response = await fetch('/api/logs');
        const data = await response.json();

        if (data.success) {
            successLog.textContent = data.logs.success || 'No success logs yet';
            errorLog.textContent = data.logs.errors || 'No error logs yet';
        } else {
            showToast('Failed to load logs', 'error');
        }
    } catch (error) {
        showToast('Failed to load logs: ' + error.message, 'error');
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Load logs on first load if on logs tab
    if (document.getElementById('logs-tab').classList.contains('active')) {
        loadLogs();
    }
});
