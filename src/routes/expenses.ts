import { type Request, Router } from "express";
import { ObjectId } from "mongodb";
import { formatResponse } from "../utils/response-format";
import { getDB } from "../db/config";

const router = Router();

const getExpenseCollection = () => getDB().collection("expenses");

// get all expenses
router.get("/", async (req: Request<{ page: string; limit: string }>, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  try {
    const skip = (page - 1) * limit;
    const result = await getExpenseCollection()
      .aggregate([
        {
          $facet: {
            data: [{ $skip: skip }, { $limit: limit }],
            metadata: [{ $count: "totalCount" }],
            summary: [
              {
                $group: {
                  _id: null,
                  totalAmount: { $sum: "$amount" },
                },
              },
            ],
          },
        },
      ])
      .toArray();

    const {
      data = [],
      metadata: [{ totalCount: totalRecords }],
      summary: [{ totalAmount }],
    } = result[0];

    const totalPages = Math.ceil(totalRecords / limit);

    res.status(200).json(
      formatResponse({
        status: 200,
        success: true,
        message: "Expenses fetched successfully",
        data: {
          data,
          page,
          totalRecords,
          totalPages,
          hasNextPage: page < totalPages,
          hasPreviousPage: page > 1,
          totalAmount,
        },
      }),
    );
  } catch (err) {
    console.error(err);
    res.status(500).json(
      formatResponse({
        status: 500,
        success: false,
        message: "Failed to fetch Expenses",
      }),
    );
  }
});

// create expense
router.post("/", async (req, res) => {
  const { body } = req;
  try {
    const result = await getExpenseCollection().insertOne(body);

    res.status(201).json(
      formatResponse({
        status: 201,
        success: true,
        message: "Expense created successfully",
        data: {
          data: result,
        },
      }),
    );
  } catch (err) {
    console.error(err);
    res.status(500).json(
      formatResponse({
        status: 500,
        success: false,
        message: "Failed to create Expense",
      }),
    );
  }
});

// update expense
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { _id, ...body } = req.body;
  try {
    const result = await getExpenseCollection().findOneAndUpdate(
      {
        _id: new ObjectId(id),
      },
      {
        $set: body,
      },
      {
        returnDocument: "after",
      },
    );
    res.status(200).json(
      formatResponse({
        status: 200,
        success: true,
        message: "Expense updated successfully",
        data: {
          data: result,
        },
      }),
    );
  } catch (err) {
    console.error(err);
    res.status(500).json(
      formatResponse({
        status: 500,
        success: false,
        message: "Failed to update Expense",
      }),
    );
  }
});

// delete expense
router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const result = await getExpenseCollection().findOneAndDelete({
      _id: new ObjectId(id),
    });
    res.status(200).json(
      formatResponse({
        status: 200,
        success: true,
        message: "Expenses deleted successfully",
        data: {
          data: result,
        },
      }),
    );
  } catch (err) {
    console.error(err);
    res.status(500).json(
      formatResponse({
        status: 500,
        success: false,
        message: "Failed to delete Expense",
      }),
    );
  }
});

export default router;
