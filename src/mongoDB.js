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
const Alwael_Users_Database = client.db('Alwael_Users_Database');
const AccountsCollection = Alwael_Users_Database.collection('Accounts');
const TokensCollection = Alwael_Users_Database.collection('Tokens');


module.exports = {client, Alwael_Users_Database, AccountsCollection, TokensCollection};