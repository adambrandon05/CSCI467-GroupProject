USE auto_parts;

-- USERS

INSERT INTO users (id, name, email, password, role) VALUES
(1, 'Test Customer', 'customer@test.com', 'Customer123!', 'customer'),
(2, 'Test Employee', 'employee@test.com', 'Employee123!', 'employee'),
(3, 'Test Admin', 'admin@test.com', 'Admin123!', 'admin');


-- INVENTORY

INSERT INTO inventory (product_id, available_quantity)
SELECT number, 50
FROM parts;

-- SHIPPING RATES

INSERT INTO shipping_rates (id, min_weight, max_weight, charge) VALUES
(1, 0.00, 1.00, 4.99),
(2, 1.01, 5.00, 7.99),
(3, 5.01, 20.00, 12.99),
(4, 20.01, 50.00, 19.99),
(5, 50.01, 999999.99, 29.99);


-- ORDERS

INSERT INTO orders
(id, user_id, total, status, shipping_address)
VALUES
(1, 1, 210.12, 'authorized', '123 Main St, DeKalb, IL'),
(2, 1, 44.57, 'authorized', '123 Main St, DeKalb, IL'),
(3, 1, 33.37, 'shipped', '123 Main St, DeKalb, IL');


-- ORDER ITEMS

INSERT INTO order_items
(order_id, product_id, quantity, unit_price)
VALUES
(1, 1, 1, 178.76),
(1, 2, 1, 23.37),
(2, 3, 1, 36.58),
(3, 10, 1, 25.38);


-- PAYMENTS

INSERT INTO payments
(order_id, amount, payment_status)
VALUES
(1, 210.12, 'authorized'),
(2, 44.57, 'authorized'),
(3, 33.37, 'authorized');


-- SHIPMENTS

INSERT INTO shipments
(order_id, rate_id, tracking_number, shipping_status, shipping_cost)
VALUES
(1, 2, NULL, 'pending', 7.99),
(2, 2, NULL, 'pending', 7.99),
(3, 2, NULL, 'shipped', 7.99);