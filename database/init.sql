-- =====================================================
-- Sales Order Management Database - Schema & Seed Data
-- =====================================================

-- Create Database (run manually if needed)
-- CREATE DATABASE SalesOrderDb;
-- GO
-- USE SalesOrderDb;
-- GO

-- =====================================================
-- Table: Client
-- =====================================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Client' AND xtype='U')
BEGIN
    CREATE TABLE Client (
        ClientId INT PRIMARY KEY IDENTITY,
        ClientName NVARCHAR(200) NOT NULL,
        Address1 NVARCHAR(200),
        Address2 NVARCHAR(200),
        Address3 NVARCHAR(200),
        Suburb NVARCHAR(100),
        [State] NVARCHAR(100),
        PostCode NVARCHAR(20)
    );
END
GO

-- =====================================================
-- Table: Item
-- =====================================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Item' AND xtype='U')
BEGIN
    CREATE TABLE Item (
        ItemId INT PRIMARY KEY IDENTITY,
        ItemCode NVARCHAR(50) NOT NULL,
        [Description] NVARCHAR(200) NOT NULL,
        Price DECIMAL(18,2) NOT NULL
    );
END
GO

-- =====================================================
-- Table: SalesOrder
-- =====================================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='SalesOrder' AND xtype='U')
BEGIN
    CREATE TABLE SalesOrder (
        OrderId INT PRIMARY KEY IDENTITY,
        ClientId INT FOREIGN KEY REFERENCES Client(ClientId),
        InvoiceNo NVARCHAR(50),
        InvoiceDate DATE,
        ReferenceNo NVARCHAR(100),
        Note NVARCHAR(500),
        TotalExcl DECIMAL(18,2),
        TotalTax DECIMAL(18,2),
        TotalIncl DECIMAL(18,2),
        CreatedAt DATETIME DEFAULT GETDATE()
    );
END
GO

-- =====================================================
-- Table: SalesOrderLine
-- =====================================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='SalesOrderLine' AND xtype='U')
BEGIN
    CREATE TABLE SalesOrderLine (
        LineId INT PRIMARY KEY IDENTITY,
        OrderId INT FOREIGN KEY REFERENCES SalesOrder(OrderId),
        ItemId INT FOREIGN KEY REFERENCES Item(ItemId),
        Note NVARCHAR(500),
        Quantity DECIMAL(18,2),
        Price DECIMAL(18,2),
        TaxRate DECIMAL(5,2),
        ExclAmount DECIMAL(18,2),
        TaxAmount DECIMAL(18,2),
        InclAmount DECIMAL(18,2)
    );
END
GO

-- =====================================================
-- Seed Data: Clients
-- =====================================================
IF NOT EXISTS (SELECT 1 FROM Client)
BEGIN
    INSERT INTO Client (ClientName, Address1, Address2, Address3, Suburb, [State], PostCode) VALUES
    ('Acme Corporation', '100 George Street', 'Level 15', NULL, 'Sydney', 'NSW', '2000'),
    ('TechNova Solutions', '250 Collins Street', 'Suite 800', NULL, 'Melbourne', 'VIC', '3000'),
    ('Green Valley Farms', '45 Adelaide Terrace', NULL, NULL, 'Perth', 'WA', '6000'),
    ('Pacific Traders Pty Ltd', '78 Queen Street', 'Building B', 'Unit 3', 'Brisbane', 'QLD', '4000'),
    ('Southern Star Logistics', '12 King William Street', NULL, NULL, 'Adelaide', 'SA', '5000');
END
GO

-- =====================================================
-- Seed Data: Items
-- =====================================================
IF NOT EXISTS (SELECT 1 FROM Item)
BEGIN
    INSERT INTO Item (ItemCode, [Description], Price) VALUES
    ('WDG-001', 'Standard Widget', 25.00),
    ('WDG-002', 'Premium Widget', 45.50),
    ('WDG-003', 'Deluxe Widget Pro', 89.99),
    ('SVC-001', 'Installation Service', 150.00),
    ('SVC-002', 'Maintenance Plan (Monthly)', 75.00),
    ('SVC-003', 'Consulting - Per Hour', 120.00),
    ('HW-001', 'Network Cable (1m)', 8.50),
    ('HW-002', 'Wireless Router', 199.99),
    ('HW-003', 'USB Hub (4-Port)', 34.95),
    ('SW-001', 'Software License - Basic', 299.00);
END
GO
