const { MongoClient } = require('mongodb');
require('dotenv').config();

let db;

async function connectDB() {
    const client = new MongoClient(process.env.MONGO_URI);
    await client.connect();
    db = client.db('laureates');
    // console.log('db.js: Połączono z MongoDB');
    return db;
}

function getDB() { return db; }

module.exports = { connectDB, getDB };