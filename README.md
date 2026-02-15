# Bitcoin Transaction Inspector

This tool allows users to inspect raw Bitcoin transaction data using a transaction hash. It fetches transaction details from the Blockstream public API and parses:

- **Inputs** (with source addresses)
- **Outputs** (with destination addresses)
- **Total BTC transferred**
- **Transaction fees**
- **Block height** and confirmations

The goal of this project was to understand the transaction structure and UTXO model at a practical level rather than conceptually.

## 🚀 Live Demo

[Insert Vercel/Netlify URL here]

## 🛠 Tech Stack

- **JavaScript** (Vanilla)
- **Fetch API** (for blockchain data)
- **Blockstream API** (public Bitcoin REST API)
- **HTML/CSS** (responsive UI)

## 📖 How It Works

1. User enters a Bitcoin transaction hash (txid)
2. App fetches transaction data from `blockstream.info/api/tx/{txid}`
3. For each input, the app traces the referenced previous transaction output (UTXO)
4. Calculates fee as: `total_input_value - total_output_value`
5. Displays structured breakdown of the transaction

## 🧠 Key Learning

The most challenging aspect was correctly calculating transaction fees. Bitcoin inputs do not directly contain value amounts—they reference previous transaction outputs. To calculate the input value, you must:

1. Retrieve the previous transaction (`input.txid`)
2. Access the specific output index (`input.vout`)
3. Extract the `value` field

This project reinforced the importance of understanding data dependencies in distributed systems.

## 🔧 Local Setup
```bash
git clone https://github.com/yourusername/bitcoin-tx-inspector.git
cd bitcoin-tx-inspector
# Open index.html in browser (no build step required)
```

## 📝 Example Transaction Hash

Try this one:
```
3b7d...
```
(Use a real recent txid from blockstream.info)

## 🎯 Future Enhancements

- Add support for Testnet transactions
- Visualize transaction graph
- Display script types (P2PKH, P2SH, SegWit)
- Fee rate calculation (sat/vByte)

---

This project is an early step toward deeper protocol-level understanding.
