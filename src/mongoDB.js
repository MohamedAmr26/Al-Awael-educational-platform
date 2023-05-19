const { MongoClient, ServerApiVersion } = require("mongodb");
const uri = "mongodb+srv://mohamed:CUyOCagc0q0tOh0N@alwael.mjcyyw2.mongodb.net/";
const client = new MongoClient(uri,  {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
}
);
const Alweal_Users_Database = client.db('Alweal_Users_Database');
const AccountsCollection = myDatabase.collection('Accounts');
const TokensCollection = myDatabase.collection('Tokens');


module.exports = {client, Alweal_Users_Database, AccountsCollection, TokensCollection};