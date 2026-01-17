-- Create the database
CREATE DATABASE library_db;
USE library_db;

-- 1. AUTHOR Table
CREATE TABLE AUTHOR (
    AUTHOR_ID CHAR(5) PRIMARY KEY,
    AUTHOR_NAME VARCHAR(100) NOT NULL,
    AUTHOR_ADDRESS VARCHAR(255)
);

-- 2. PUBLISHER Table
CREATE TABLE PUBLISHER (
    PUBLISHER_ID CHAR(5) PRIMARY KEY,
    PUBLISHER_NAME VARCHAR(100) NOT NULL,
    PUBLISHER_ADDRESS VARCHAR(255)
);

-- 3. DEPARTMENT Table
CREATE TABLE DEPARTMENT (
    DEPT_ID CHAR(5) PRIMARY KEY,
    DEPT_NAME VARCHAR(100) NOT NULL,
    RACK_NO VARCHAR(10)
);

-- 4. BOOKS Table
CREATE TABLE BOOKS (
    BOOK_ID CHAR(5) PRIMARY KEY,
    ISBN VARCHAR(17) UNIQUE NOT NULL, -- e.g., 978-3-16-148410-0
    TITLE VARCHAR(255) NOT NULL,
    AUTHOR_ID CHAR(5),
    PUBLISHER_ID CHAR(5),
    DEPT_ID CHAR(5),
    -- Foreign Keys
    FOREIGN KEY (AUTHOR_ID) REFERENCES AUTHOR(AUTHOR_ID),
    FOREIGN KEY (PUBLISHER_ID) REFERENCES PUBLISHER(PUBLISHER_ID),
    FOREIGN KEY (DEPT_ID) REFERENCES DEPARTMENT(DEPT_ID)
);

-- 5. BORROWER Table (renamed from BORROWER in your schema to avoid confusion with the attribute 'BORROWER' in BOOKS)
CREATE TABLE LIBRARY_BORROWER (
    BRW_ID CHAR(5) PRIMARY KEY,
    NAME VARCHAR(100) NOT NULL,
    ADDRESS VARCHAR(255),
    PHONE VARCHAR(15)
    -- BOOK_1 and BOOK_2 attributes are moved to the TRANSACTION table for better normalization
);

-- 6. LOGIN Table (for authentication)
CREATE TABLE LOGIN (
    USER_ID INT AUTO_INCREMENT PRIMARY KEY,
    USERNAME VARCHAR(50) UNIQUE NOT NULL,
    PASSWORD_HASH VARCHAR(255) NOT NULL, -- To store hashed passwords
    ROLE ENUM('admin', 'user') NOT NULL, -- Distinguish between Admin and User
    BRW_ID CHAR(5) UNIQUE, -- Links to LIBRARY_BORROWER for 'user' role
    FOREIGN KEY (BRW_ID) REFERENCES LIBRARY_BORROWER(BRW_ID)
);

-- 7. TRANSACTION Table (for tracking borrows and returns)
CREATE TABLE TRANSACTION (
    TRANS_ID INT AUTO_INCREMENT PRIMARY KEY,
    BRW_ID CHAR(5) NOT NULL,
    BOOK_ID CHAR(5) NOT NULL,
    BORROW_DATE DATE NOT NULL,
    DUE_DATE DATE,
    RETURN_DATE DATE, -- NULL if not returned
    AUTHED_BY VARCHAR(50), -- e.g., 'admin' username
    UNIQUE KEY unique_borrow (BRW_ID, BOOK_ID, RETURN_DATE), -- A user can't borrow the same book twice without returning it
    FOREIGN KEY (BRW_ID) REFERENCES LIBRARY_BORROWER(BRW_ID),
    FOREIGN KEY (BOOK_ID) REFERENCES BOOKS(BOOK_ID)
);

-- Initial Admin and User Setup (example data)
-- Insert a dummy borrower first (for the 'user' login)
INSERT INTO LIBRARY_BORROWER (BRW_ID, NAME, ADDRESS, PHONE) VALUES ('B0001', 'John User', '123 User St', '555-1234');

-- Insert initial login credentials (password would be hashed in a real app)
-- For demonstration, let's use 'password123' as the plain text password for now
-- In the backend code, we will hash this.
-- For simple setup:
-- Admin: username 'admin', password 'adminpass'
-- User: username 'user', password 'userpass' (linked to BRW_ID 'B0001')
INSERT INTO LOGIN (USERNAME, PASSWORD_HASH, ROLE, BRW_ID) VALUES 
('admin', 'adminpass', 'admin', NULL),
('user', 'userpass', 'user', 'B0001');

-- Add example book data
INSERT INTO AUTHOR (AUTHOR_ID, AUTHOR_NAME, AUTHOR_ADDRESS) VALUES 
('A0001', 'J.R.R. Tolkien', 'Oxford, UK');

INSERT INTO PUBLISHER (PUBLISHER_ID, PUBLISHER_NAME, PUBLISHER_ADDRESS) VALUES 
('P0001', 'Allen & Unwin', 'London, UK');

INSERT INTO DEPARTMENT (DEPT_ID, DEPT_NAME, RACK_NO) VALUES 
('D0001', 'Fiction', 'R01');

INSERT INTO BOOKS (BOOK_ID, ISBN, TITLE, AUTHOR_ID, PUBLISHER_ID, DEPT_ID) VALUES
('K0001', '978-0-618-26023-4', 'The Hobbit', 'A0001', 'P0001', 'D0001');

-- SETTING BECRYPT PASSWORD
USE library_db;
UPDATE LOGIN SET PASSWORD_HASH = '$2y$10$Jy2Ju90K6/qkb2HaUGhPMOvA.Z3957iLCHCjNkit05b0KNewSs8wa' WHERE USERNAME = 'admin';

USE library_db;
-- 1. Change the delimiter
DELIMITER $$

-- 2. Your trigger, ending with the new delimiter
CREATE TRIGGER after_book_borrow
AFTER INSERT ON TRANSACTION
FOR EACH ROW
BEGIN
    UPDATE BOOKS 
    SET is_available = FALSE 
    WHERE BOOK_ID = NEW.BOOK_ID;
END$$

-- 3. Change the delimiter back to normal
DELIMITER ;

-- 1. Change the delimiter
DELIMITER $$

-- 2. Your second trigger
CREATE TRIGGER after_book_return
AFTER UPDATE ON TRANSACTION
FOR EACH ROW
BEGIN
    -- Check if the RETURN_DATE was just set (i.e., it was NULL before, but is NOT NULL now)
    IF NEW.RETURN_DATE IS NOT NULL AND OLD.RETURN_DATE IS NULL THEN
        -- Set the 'is_available' flag back to TRUE (1)
        UPDATE BOOKS 
        SET is_available = TRUE 
        WHERE BOOK_ID = NEW.BOOK_ID;
    END IF;
END$$

-- 3. Change it back
DELIMITER ;

use library_db;
select * from author;
select * from books;
select * from department;
select * from library_borrower;
select * from login;
select * from publisher;
select * from transaction;