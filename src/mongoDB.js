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

module.exports = client;