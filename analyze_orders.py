import csv

with open("data.csv", "r", encoding="utf-8-sig") as file:
    orders = list(csv.DictReader(file))

total_orders = len(orders)
total_clothes = sum(int(row["Quantity"]) for row in orders)
total_revenue = sum(float(row["Total"]) for row in orders)

highest_order = max(orders, key=lambda row: float(row["Total"]))

print("\n===== ASHRAF POWER LAUNDRY REPORT =====")
print("Total Orders:", total_orders)
print("Total Clothes:", total_clothes)
print("Total Revenue: Rs.", total_revenue)
print("Highest Bill:", highest_order["Customer"])
print("Highest Bill Amount: Rs.", highest_order["Total"])
print("======================================")
