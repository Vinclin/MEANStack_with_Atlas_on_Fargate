import * as express from "express";
import * as mongodb from "mongodb";
import rateLimit from "express-rate-limit";
import { collections } from "./database";

export const employeeRouter = express.Router();
employeeRouter.use(express.json());

const employeeWriteLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
});

function getEmployeeCollection() {
    if (!collections.employees) {
        throw new Error("Database is not initialized.");
    }
    return collections.employees;
}

function getEmployeeId(id: string | string[] | undefined): string | undefined {
    return Array.isArray(id) ? id[0] : id;
}

employeeRouter.get("/", employeeWriteLimiter, async (_req, res) => {
    try {
        const employees = await getEmployeeCollection().find({}).toArray();
        res.status(200).json(employees);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to retrieve employees." });
    }
});

employeeRouter.get("/:id", employeeWriteLimiter, async (req, res) => {
    try {
        const id = getEmployeeId(req.params.id);
        if (!id) {
            res.status(400).json({ message: "Invalid employee ID." });
            return;
        }
        const query = { _id: new mongodb.ObjectId(id) };
        const employee = await getEmployeeCollection().findOne(query);

        if (employee) {
            res.status(200).json(employee);
        } else {
            res.status(404).json({ message: "Failed to find employee." });
        }
    } catch (error) {
        console.error(error);
        res.status(404).json({ message: "Failed to find employee." });
    }
});

employeeRouter.post("/", employeeWriteLimiter, async (req, res) => {
    try {
        const employee = req.body;
        const result = await getEmployeeCollection().insertOne(employee);

        if (result.acknowledged) {
            res.status(201).json({
                message: "Created a new employee.",
                id: result.insertedId.toString(),
            });
        } else {
            res.status(500).json({ message: "Failed to create a new employee." });
        }
    } catch (error) {
        console.error(error);
        res.status(400).json({ message: "Failed to create employee." });
    }
});

employeeRouter.put("/:id", employeeWriteLimiter, async (req, res) => {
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
        const employeeUpdate: Record<string, unknown> = {};

        for (const field of allowedFields) {
            if (Object.prototype.hasOwnProperty.call(body, field)) {
                employeeUpdate[field] = body[field];
            }
        }

        const query = { _id: new mongodb.ObjectId(id) };
        const result = await getEmployeeCollection().updateOne(query, { $set: employeeUpdate });

        if (result && result.matchedCount) {
            res.status(200).json({ message: "Updated employee.", id });
        } else if (!result.matchedCount) {
            res.status(404).json({ message: "Failed to find employee." });
        } else {
            res.status(304).json({ message: "Failed to update employee." });
        }
    } catch (error) {
        console.error(error);
        res.status(400).json({ message: "Failed to update employee." });
    }
});

employeeRouter.delete("/:id", employeeWriteLimiter, async (req, res) => {
    try {
        const id = getEmployeeId(req.params.id);
        if (!id) {
            res.status(400).json({ message: "Invalid employee ID." });
            return;
        }
        const query = { _id: new mongodb.ObjectId(id) };
        const result = await getEmployeeCollection().deleteOne(query);

        if (result && result.deletedCount) {
            res.status(202).json({ message: "Removed employee.", id });
        } else if (!result) {
            res.status(400).json({ message: "Failed to remove employee." });
        } else if (!result.deletedCount) {
            res.status(404).json({ message: "Failed to find employee." });
        }
    } catch (error) {
        console.error(error);
        res.status(400).json({ message: "Failed to remove employee." });
    }
});
