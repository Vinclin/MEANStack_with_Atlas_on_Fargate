"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// import * as dotenv from "dotenv";
const cors_1 = __importDefault(require("cors"));
const express_1 = __importDefault(require("express"));
const database_1 = require("./database");
const employee_routes_1 = require("./employee.routes");
const client_secrets_manager_1 = require("@aws-sdk/client-secrets-manager");
const secret_name = "workshop/atlas_secret";
const client = new client_secrets_manager_1.SecretsManagerClient({});
let response;
client.send(new client_secrets_manager_1.GetSecretValueCommand({
    SecretId: secret_name,
    VersionStage: "AWSCURRENT", // VersionStage defaults to AWSCURRENT if unspecified
})).then((data) => {
    let response = data;
    const secret = response ? response.SecretString : null;
    const ATLAS_URI = secret;
    (0, database_1.connectToDatabase)(ATLAS_URI)
        .then(() => {
        const app = (0, express_1.default)();
        app.use((0, cors_1.default)());
        app.use("/employees", employee_routes_1.employeeRouter);
        // start the Express server
        app.listen(5200, () => {
            console.log(`Server running at http://localhost:5200...`);
        });
    })
        .catch(error => console.error(error));
}).catch((error) => {
    // For a list of exceptions thrown, see
    // https://docs.aws.amazon.com/secretsmanager/latest/apireference/API_GetSecretValue.html
    console.log(error);
});
//# sourceMappingURL=server.js.map