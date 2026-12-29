from flask import Flask, jsonify, request
from flask_cors import CORS
import mysql.connector
from dotenv import load_dotenv
from datetime import date
import os

load_dotenv()

app = Flask(__name__)
CORS(app)


# DATABASE CONNECTION

def get_db_connection():
    return mysql.connector.connect(
        host=os.getenv("DB_HOST"),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        database=os.getenv("DB_NAME")
    )


def money(value):
    return float(value or 0)


# HOME

@app.route("/")
def home():
    return jsonify({"message": "Laundry Management Backend Running"})


# DATABASE HEALTH

@app.route("/api/health")
def health():
    try:
        connection = get_db_connection()
        connection.close()

        return jsonify({
            "status": "success",
            "message": "MySQL Connected Successfully!"
        })

    except Exception as error:
        return jsonify({"error": str(error)}), 500


# CUSTOMERS

@app.route("/api/customers", methods=["GET"])
def get_customers():
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    cursor.execute("SELECT * FROM customers ORDER BY id DESC")
    customers = cursor.fetchall()

    cursor.close()
    connection.close()

    return jsonify(customers)


@app.route("/api/customers", methods=["POST"])
def add_customer():
    data = request.get_json()

    name = data.get("name", "").strip()

    if not name:
        return jsonify({"error": "Customer name is required"}), 400

    connection = get_db_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        INSERT INTO customers (name, phone, address)
        VALUES (%s, %s, %s)
        """,
        (
            name,
            data.get("phone", ""),
            data.get("address", "")
        )
    )

    connection.commit()
    customer_id = cursor.lastrowid

    cursor.close()
    connection.close()

    return jsonify({
        "message": "Customer added successfully",
        "id": customer_id
    }), 201


@app.route("/api/customers/<int:customer_id>", methods=["PUT"])
def update_customer(customer_id):
    data = request.get_json()

    connection = get_db_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        UPDATE customers
        SET name = %s, phone = %s, address = %s
        WHERE id = %s
        """,
        (
            data.get("name", "").strip(),
            data.get("phone", ""),
            data.get("address", ""),
            customer_id
        )
    )

    connection.commit()
    updated = cursor.rowcount

    cursor.close()
    connection.close()

    if not updated:
        return jsonify({"error": "Customer not found"}), 404

    return jsonify({"message": "Customer updated successfully"})


@app.route("/api/customers/<int:customer_id>", methods=["DELETE"])
def delete_customer(customer_id):
    connection = get_db_connection()
    cursor = connection.cursor()

    cursor.execute(
        "SELECT id FROM orders WHERE customer_id = %s",
        (customer_id,)
    )

    if cursor.fetchone():
        cursor.close()
        connection.close()

        return jsonify({
            "error": "Cannot delete customer because orders exist."
        }), 400

    cursor.execute(
        "DELETE FROM customers WHERE id = %s",
        (customer_id,)
    )

    connection.commit()
    deleted = cursor.rowcount

    cursor.close()
    connection.close()

    if not deleted:
        return jsonify({"error": "Customer not found"}), 404

    return jsonify({"message": "Customer deleted successfully"})


# LAUNDRY ORDERS

@app.route("/api/orders", methods=["GET"])
def get_orders():
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    cursor.execute("""
        SELECT
            o.*,
            c.name AS customer_name
        FROM orders o
        JOIN customers c ON o.customer_id = c.id
        ORDER BY o.id DESC
    """)

    rows = cursor.fetchall()
    result = []

    for order in rows:
        order_id = order["id"]

        cursor.execute(
            "SELECT * FROM order_items WHERE order_id = %s",
            (order_id,)
        )

        items = cursor.fetchall()

        cursor.execute(
            "SELECT * FROM payments WHERE order_id = %s ORDER BY id",
            (order_id,)
        )

        payments = cursor.fetchall()

        cursor.execute(
            "SELECT * FROM damages WHERE order_id = %s ORDER BY id DESC LIMIT 1",
            (order_id,)
        )

        damage = cursor.fetchone()

        paid_amount = sum(money(p["amount"]) for p in payments)

        result.append({
            "id": order_id,
            "orderNumber": order["order_number"],
            "customerId": order["customer_id"],
            "customerName": order["customer_name"],
            "items": [
                {
                    "cloth": item["cloth"],
                    "service": item["service"],
                    "quantity": item["quantity"],
                    "price": money(item["price"])
                }
                for item in items
            ],
            "deliveryType": order["delivery_type"] or "Shop Pickup",
            "pickupType": order["pickup_type"] or "Customer Drop-off",
            "deliveryCharge": money(order["delivery_charge"]),
            "deliveryDate": (
                order["delivery_date"].isoformat()
                if order["delivery_date"] else ""
            ),
            "total": money(order["total_amount"]),
            "paidAmount": paid_amount,
            "payments": [
                {
                    "amount": money(p["amount"]),
                    "method": p["payment_method"] or "Cash",
                    "date": str(p["payment_date"])
                }
                for p in payments
            ],
            "status": order["status"] or "Pending",
            "paymentStatus": (
                "Paid" if paid_amount >= money(order["total_amount"])
                else "Partial" if paid_amount > 0
                else "Unpaid"
            ),
            "damageAmount": money(damage["damage_amount"]) if damage else 0,
            "ownerShare": money(damage["owner_share"]) if damage else 0,
            "customerShare": money(damage["customer_share"]) if damage else 0,
            "damageNote": damage["description"] if damage else "",
            "date": str(order["order_date"])
        })

    cursor.close()
    connection.close()

    return jsonify(result)


@app.route("/api/orders", methods=["POST"])
def add_order():
    data = request.get_json()

    connection = get_db_connection()
    cursor = connection.cursor()

    try:
        customer_id = data.get("customerId")
        items = data.get("items", [])

        if not customer_id or not items:
            return jsonify({"error": "Customer and clothing items are required"}), 400

        cursor.execute(
            "SELECT id FROM customers WHERE id = %s",
            (customer_id,)
        )

        if not cursor.fetchone():
            return jsonify({"error": "Customer not found"}), 404

        delivery_charge = float(data.get("deliveryCharge", 0))
        total = sum(
            int(item["quantity"]) * float(item["price"])
            for item in items
        ) + delivery_charge

        cursor.execute("""
            INSERT INTO orders (
                order_number, customer_id, order_date,
                delivery_date, pickup_type, delivery_type,
                delivery_charge, total_amount, status
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
        """, (
            data["orderNumber"],
            customer_id,
            date.today(),
            data.get("deliveryDate") or None,
            data.get("pickupType"),
            data.get("deliveryType"),
            delivery_charge,
            total,
            "Pending"
        ))

        order_id = cursor.lastrowid

        for item in items:
            cursor.execute("""
                INSERT INTO order_items (
                    order_id, cloth, service, quantity, price
                )
                VALUES (%s, %s, %s, %s, %s)
            """, (
                order_id,
                item["cloth"],
                item["service"],
                int(item["quantity"]),
                float(item["price"])
            ))

        connection.commit()

        return jsonify({
            "message": "Order created successfully",
            "id": order_id
        }), 201

    except Exception as error:
        connection.rollback()
        return jsonify({"error": str(error)}), 500

    finally:
        cursor.close()
        connection.close()


@app.route("/api/orders/<int:order_id>", methods=["PUT"])
def update_order(order_id):
    data = request.get_json()

    connection = get_db_connection()
    cursor = connection.cursor()

    cursor.execute(
        "UPDATE orders SET status = %s WHERE id = %s",
        (data.get("status"), order_id)
    )

    connection.commit()
    updated = cursor.rowcount

    cursor.close()
    connection.close()

    if not updated:
        return jsonify({"error": "Order not found"}), 404

    return jsonify({"message": "Order updated successfully"})


@app.route("/api/orders/<int:order_id>", methods=["DELETE"])
def delete_order(order_id):
    connection = get_db_connection()
    cursor = connection.cursor()

    try:
        cursor.execute("DELETE FROM payments WHERE order_id = %s", (order_id,))
        cursor.execute("DELETE FROM damages WHERE order_id = %s", (order_id,))
        cursor.execute("DELETE FROM order_items WHERE order_id = %s", (order_id,))
        cursor.execute("DELETE FROM orders WHERE id = %s", (order_id,))

        deleted = cursor.rowcount

        connection.commit()

        if not deleted:
            return jsonify({"error": "Order not found"}), 404

        return jsonify({"message": "Order deleted successfully"})

    except Exception as error:
        connection.rollback()
        return jsonify({"error": str(error)}), 500

    finally:
        cursor.close()
        connection.close()


# PAYMENTS

@app.route("/api/payments", methods=["POST"])
def add_payment():
    data = request.get_json()

    order_id = data.get("orderId")
    amount = float(data.get("amount", 0))

    if amount <= 0:
        return jsonify({"error": "Enter a valid payment amount"}), 400

    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    try:
        cursor.execute(
            "SELECT total_amount FROM orders WHERE id = %s",
            (order_id,)
        )

        order = cursor.fetchone()

        if not order:
            return jsonify({"error": "Order not found"}), 404

        cursor.execute(
            "SELECT COALESCE(SUM(amount), 0) AS paid FROM payments WHERE order_id = %s",
            (order_id,)
        )

        paid = money(cursor.fetchone()["paid"])
        balance = money(order["total_amount"]) - paid

        if amount > balance:
            return jsonify({
                "error": f"Remaining balance is only ₹{balance}"
            }), 400

        cursor.execute("""
            INSERT INTO payments (order_id, amount, payment_method)
            VALUES (%s, %s, %s)
        """, (
            order_id,
            amount,
            data.get("method", "Cash")
        ))

        connection.commit()

        return jsonify({"message": "Payment recorded successfully"}), 201

    except Exception as error:
        connection.rollback()
        return jsonify({"error": str(error)}), 500

    finally:
        cursor.close()
        connection.close()


# DAMAGE & COMPENSATION

@app.route("/api/damages", methods=["POST"])
def save_damage():
    data = request.get_json()

    order_id = data.get("orderId")
    amount = float(data.get("amount", 0))
    description = data.get("description", "").strip()

    if amount <= 0 or not description:
        return jsonify({"error": "Damage amount and description are required"}), 400

    connection = get_db_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            "SELECT id FROM orders WHERE id = %s",
            (order_id,)
        )

        if not cursor.fetchone():
            return jsonify({"error": "Order not found"}), 404

        cursor.execute(
            "DELETE FROM damages WHERE order_id = %s",
            (order_id,)
        )

        cursor.execute("""
            INSERT INTO damages (
                order_id, description, damage_amount,
                owner_share, customer_share
            )
            VALUES (%s, %s, %s, %s, %s)
        """, (
            order_id,
            description,
            amount,
            amount / 2,
            amount / 2
        ))

        connection.commit()

        return jsonify({"message": "Damage recorded successfully"}), 201

    except Exception as error:
        connection.rollback()
        return jsonify({"error": str(error)}), 500

    finally:
        cursor.close()
        connection.close()


if __name__ == "__main__":
    app.run(debug=True, port=5000)