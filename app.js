// DOM Elements
const txidInput = document.getElementById('txidInput');
const inspectBtn = document.getElementById('inspectBtn');
const errorMessage = document.getElementById('errorMessage');
const loading = document.getElementById('loading');
const results = document.getElementById('results');

// API Base URL
const API_BASE = 'https://blockstream.info/api';

// Event Listeners
inspectBtn.addEventListener('click', inspectTransaction);
txidInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') inspectTransaction();
});

// Main Function
async function inspectTransaction() {
    const txid = txidInput.value.trim();
    
    // Validation
    if (!txid) {
        showError('Please enter a transaction hash');
        return;
    }
    
    if (txid.length !== 64) {
        showError('Invalid transaction hash (must be 64 characters)');
        return;
    }
    
    // Reset UI
    hideError();
    hideResults();
    showLoading();
    
    try {
        // Fetch transaction data
        const txData = await fetchTransaction(txid);
        
        // Fetch input values (this is the tricky part)
        const inputValues = await fetchInputValues(txData.vin);
        
        // Calculate totals and fee
        const totalInput = inputValues.reduce((sum, val) => sum + val, 0);
        const totalOutput = txData.vout.reduce((sum, out) => sum + out.value, 0);
        const fee = totalInput - totalOutput;
        
        // Display results
        displayTransaction(txData, inputValues, totalInput, totalOutput, fee);
        
    } catch (error) {
        showError(error.message);
    } finally {
        hideLoading();
    }
}

// Fetch transaction from API
async function fetchTransaction(txid) {
    const response = await fetch(`${API_BASE}/tx/${txid}`);
    
    if (!response.ok) {
        throw new Error('Transaction not found. Please check the hash.');
    }
    
    return await response.json();
}

// Fetch input values (must query previous transactions)
async function fetchInputValues(inputs) {
    const values = [];
    
    for (const input of inputs) {
        if (input.is_coinbase) {
            values.push(0); // Coinbase transactions have no previous output
        } else {
            try {
                const prevTx = await fetchTransaction(input.txid);
                const prevOutput = prevTx.vout[input.vout];
                values.push(prevOutput.value);
            } catch (error) {
                console.error('Error fetching input value:', error);
                values.push(0);
            }
        }
    }
    
    return values;
}

// Display transaction data
function displayTransaction(tx, inputValues, totalInput, totalOutput, fee) {
    // Overview
    document.getElementById('txid').textContent = tx.txid;
    document.getElementById('blockHeight').textContent = tx.status.block_height || 'Unconfirmed';
    document.getElementById('confirmations').textContent = tx.status.confirmed ? '✓ Confirmed' : 'Pending';
    document.getElementById('size').textContent = `${tx.size} bytes`;
    document.getElementById('weight').textContent = `${tx.weight} WU`;
    document.getElementById('fee').textContent = satoshiToBTC(fee);
    
    // Inputs
    document.getElementById('inputCount').textContent = tx.vin.length;
    const inputsHTML = tx.vin.map((input, index) => {
        if (input.is_coinbase) {
            return `
                <div class="tx-item">
                    <div class="tx-address coinbase">Coinbase (newly minted coins)</div>
                    <div class="tx-value">${satoshiToBTC(inputValues[index])} BTC</div>
                </div>
            `;
        }
        
        const address = input.prevout?.scriptpubkey_address || 'Unknown';
        return `
            <div class="tx-item">
                <div class="tx-address">${address}</div>
                <div class="tx-value">${satoshiToBTC(inputValues[index])} BTC</div>
            </div>
        `;
    }).join('');
    document.getElementById('inputs').innerHTML = inputsHTML;
    
    // Outputs
    document.getElementById('outputCount').textContent = tx.vout.length;
    const outputsHTML = tx.vout.map(output => {
        const address = output.scriptpubkey_address || 'OP_RETURN / Unknown';
        return `
            <div class="tx-item">
                <div class="tx-address">${address}</div>
                <div class="tx-value">${satoshiToBTC(output.value)} BTC</div>
            </div>
        `;
    }).join('');
    document.getElementById('outputs').innerHTML = outputsHTML;
    
    // Totals
    document.getElementById('totalInput').textContent = satoshiToBTC(totalInput);
    document.getElementById('totalOutput').textContent = satoshiToBTC(totalOutput);
    
    showResults();
}

// Utility: Convert satoshis to BTC
function satoshiToBTC(satoshis) {
    return (satoshis / 100000000).toFixed(8);
}

// UI Helpers
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden');
}

function hideError() {
    errorMessage.classList.add('hidden');
}

function showLoading() {
    loading.classList.remove('hidden');
}

function hideLoading() {
    loading.classList.add('hidden');
}

function showResults() {
    results.classList.remove('hidden');
}

function hideResults() {
    results.classList.add('hidden');
}