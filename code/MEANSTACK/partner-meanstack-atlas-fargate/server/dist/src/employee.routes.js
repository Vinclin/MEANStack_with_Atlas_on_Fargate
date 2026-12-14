"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.employeeRouter = void 0;
const express = __importStar(require("express"));
const mongodb = __importStar(require("mongodb"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const database_1 = require("./database");
exports.employeeRouter = express.Router();
exports.employeeRouter.use(express.json());
const employeeWriteLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 100,
});
function getEmployeeCollection() {
    if (!database_1.collections.employees) {
        throw new Error("Database is not initialized.");
    }
    return database_1.collections.employees;
}
function getEmployeeId(id) {
    return Array.isArray(id) ? id[0] : id;
}
exports.employeeRouter.get("/", employeeWriteLimiter, (_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const employees = yield getEmployeeCollection().find({}).toArray();
        res.status(200).json(employees);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to retrieve employees." });
    }
}));
exports.employeeRouter.get("/:id", employeeWriteLimiter, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = getEmployeeId(req.params.id);
        if (!id) {
            res.status(400).json({ message: "Invalid employee ID." });
            return;
        }
        const query = { _id: new mongodb.ObjectId(id) };
        const employee = yield getEmployeeCollection().findOne(query);
        if (employee) {
            res.status(200).json(employee);
        }
        else {
            res.status(404).json({ message: "Failed to find employee." });
        }
    }
    catch (error) {
        console.error(error);
        res.status(404).json({ message: "Failed to find employee." });
    }
}));
exports.employeeRouter.post("/", employeeWriteLimiter, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const employee = req.body;
        const result = yield getEmployeeCollection().insertOne(employee);
        if (result.acknowledged) {
            res.status(201).json({
                message: "Created a new employee.",
                id: result.insertedId.toString(),
            });
        }
        else {
            res.status(500).json({ message: "Failed to create a new employee." });
        }
    }
    catch (error) {
        console.error(error);
        res.status(400).json({ message: "Failed to create employee." });
    }
}));
exports.employeeRouter.put("/:id", employeeWriteLimiter, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = getEmployeeId(req.params.id);
        if (!id) {
            res.status(400).json({ message: "Invalid employee ID." });
            return;
        }
        const body = req.body;
        if (!body || typeof body !== "object" || Array.isArray(body)) {
            res.status(400).json({ message: "Invalid employee payload." });
            return;
        }
        const allowedFields = ["name", "position", "level"];
        const employeeUpdate = {};
        for (const field of allowedFields) {
            if (Object.prototype.hasOwnProperty.call(body, field)) {
                employeeUpdate[field] = body[field];
            }
        }
        const query = { _id: new mongodb.ObjectId(id) };
        const result = yield getEmployeeCollection().updateOne(query, { $set: employeeUpdate });
        if (result && result.matchedCount) {
            res.status(200).json({ message: "Updated employee.", id });
        }
        else if (!result.matchedCount) {
            res.status(404).json({ message: "Failed to find employee." });
        }
        else {
            res.status(304).json({ message: "Failed to update employee." });
        }
    }
    catch (error) {
        console.error(error);
        res.status(400).json({ message: "Failed to update employee." });
    }
}));
exports.employeeRouter.delete("/:id", employeeWriteLimiter, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = getEmployeeId(req.params.id);
        if (!id) {
            res.status(400).json({ message: "Invalid employee ID." });
            return;
        }
        const query = { _id: new mongodb.ObjectId(id) };
        const result = yield getEmployeeCollection().deleteOne(query);
        if (result && result.deletedCount) {
            res.status(202).json({ message: "Removed employee.", id });
        }
        else if (!result) {
            res.status(400).json({ message: "Failed to remove employee." });
        }
        else if (!result.deletedCount) {
            res.status(404).json({ message: "Failed to find employee." });
        }
    }
    catch (error) {
        console.error(error);
        res.status(400).json({ message: "Failed to remove employee." });
    }
}));
//# sourceMappingURL=employee.routes.js.map