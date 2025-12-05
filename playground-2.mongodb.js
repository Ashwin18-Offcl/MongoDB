const { MongoClient } = require("mongodb");

const uri = "mongodb://127.0.0.1:27017"; 
const client = new MongoClient(uri);

async function run() {
    await client.connect();
    const db = client.db("sampleStore");

    // Insert customers
    await db.collection("customers").insertMany([
        { _id: 1, name: "Ashwin Kumar", email: "ashwin@example.com", phone: "9876543210" },
        { _id: 2, name: "Priya Sharma", email: "priya@example.com", phone: "9123456780" },
        { _id: 3, name: "Rohan Singh", email: "rohan@example.com", phone: "9001112223" }
    ]);

    // Insert products
    await db.collection("products").insertMany([
        { _id: 101, name: "Laptop", price: 55000, stock: 10 },
        { _id: 102, name: "Headphones", price: 1500, stock: 50 },
        { _id: 103, name: "Keyboard", price: 800, stock: 30 }
    ]);

    // Insert orders
    await db.collection("orders").insertMany([
        { order_id: 1, customer_id: 1, product_id: 101, quantity: 1, order_date: "2024-01-12" },
        { order_id: 2, customer_id: 2, product_id: 102, quantity: 2, order_date: "2024-02-05" },
        { order_id: 3, customer_id: 1, product_id: 103, quantity: 3, order_date: "2024-03-18" }
    ]);

    // Combined lookup
    const result = await db.collection("orders").aggregate([
        {
            $lookup: {
                from: "customers",
                localField: "customer_id",
                foreignField: "_id",
                as: "customer"
            }
        },
        { $unwind: "$customer" },
        {
            $lookup: {
                from: "products",
                localField: "product_id",
                foreignField: "_id",
                as: "product"
            }
        },
        { $unwind: "$product" },
        {
            $project: {
                order_id: 1,
                order_date: 1,
                quantity: 1,
                customer_name: "$customer.name",
                product_name: "$product.name",
                price: "$product.price",
                total_amount: { $multiply: ["$quantity", "$product.price"] }
            }
        }
    ]).toArray();

    console.log(result);
    await client.close();
}

run().catch(console.error);
