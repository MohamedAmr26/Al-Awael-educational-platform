const { MongoClient, ServerApiVersion, ObjectId} = require("mongodb");
const uri = "mongodb+srv://Render:3QRgSWUwBxUcKfnX@alwael.mjcyyw2.mongodb.net/";
const client = new MongoClient(uri,  {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
}
);

const Alwael_Users_Database = client.db('Alwael_Users_Database');
const Admins_Database = client.db('Admins');
const Subjects_Database = client.db('Subjects');

const AccountsCollection = Alwael_Users_Database.collection('Accounts');
const PlansLecturesCollection = Alwael_Users_Database.collection('PlansLectures');
const PlansCollection = Alwael_Users_Database.collection('Plans');
const TokensCollection = Alwael_Users_Database.collection('Tokens');
const WalletRequestsCollection = Admins_Database.collection('WalletRequests');
const AdminsAccountsCollection = Admins_Database.collection('Accounts');
const StatisticsCollection = Admins_Database.collection('Statistics');
const LecturesStatisticsCollection = Admins_Database.collection('LecturesStatistics');
const GradesCollection = Subjects_Database.collection('Grades');
const TeachersCollection = Subjects_Database.collection('Teachers');
const BoughtLecturesCollection = Alwael_Users_Database.collection('BoughtLectures');

const ID = ObjectId;

module.exports = {
    client,
    Alwael_Users_Database,
    Admins_Database,
    AccountsCollection,
    TokensCollection,
    WalletRequestsCollection,
    ID,
    GradesCollection,
    Subjects_Database,
    TeachersCollection,
    BoughtLecturesCollection,
    AdminsAccountsCollection,
    PlansLecturesCollection,
    PlansCollection,
    StatisticsCollection,
    LecturesStatisticsCollection
};