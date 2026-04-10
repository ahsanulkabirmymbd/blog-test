-- Create the blog database
CREATE DATABASE IF NOT EXISTS exapp_blog;

-- Use the database
USE exapp_blog;

-- Create articles table (example)
CREATE TABLE IF NOT EXISTS articles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  content TEXT,
  featured_image VARCHAR(255),
  author VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create users table (example)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create media table for file uploads
CREATE TABLE IF NOT EXISTS media (
  id INT AUTO_INCREMENT PRIMARY KEY,
  filename VARCHAR(255) NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  mimetype VARCHAR(100) NOT NULL,
  size INT NOT NULL,
  path VARCHAR(500) NOT NULL,
  uploaded_by VARCHAR(100),
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample articles
INSERT INTO articles (title, content, author) VALUES
('Welcome to Our Blog', 'This is the first article on our blog. Welcome to our Express.js application with MySQL database integration.', 'Admin'),
('Getting Started with Node.js', 'Node.js is a powerful JavaScript runtime built on Chrome\'s V8 JavaScript engine. It allows you to run JavaScript on the server side.', 'John Doe'),
('Express.js Best Practices', 'Express.js is a minimal and flexible Node.js web application framework. Here are some best practices for building robust applications.', 'Jane Smith'),
('Database Design Principles', 'Good database design is crucial for application performance and maintainability. Learn about normalization, indexing, and relationships.', 'Bob Johnson'),
('REST API Pagination', 'Implementing pagination makes API responses manageable for large datasets.', 'Admin'),
('Authentication Strategies', 'Explore token-based authentication versus session-based methods.', 'Alice Kim'),
('File Upload Security', 'Ensure uploaded files are scanned, validated, and sanitized before storage.', 'Jamie Chen'),
('Migrating MySQL Schemas', 'Use migrations to safely evolve your database schema with rollbacks.', 'Chris M.'),
('Deploying Node to Production', 'Use process managers, env variables, and logging when deploying Node apps.', 'Sam Patel'),
('Performance Tuning SQL', 'Indexing and query optimization drastically improve response times.', 'Erin Lee'),
('Understanding Async/Await', 'Async/await reduces callback complexity and improves code readability.', 'Mike Park'),
('Using Express Middleware', 'Middleware is the core concept for request processing in Express.', 'Alex Johnson'),
('Building React Frontends', 'React component design patterns for scalable UIs.', 'Patricia Gomez'),
('Testing with Jest', 'Automated tests improve reliability and make refactors safe.', 'Sasha Y.'),
('Caching Strategies', 'Leverage in-memory and CDN caching for API responsiveness.', 'Nina Roberts'),
('Logging in Node Apps', 'Structured logs are essential for debugging and monitoring.', 'Tim Cruz'),
('Error Handling', 'Graceful error handling gives better user experience and security.', 'Riley Wong'),
('Using Docker', 'Containerize your app for consistent environments across development and prod.', 'Jordan Smith'),
('Real-time Sockets', 'Integrate socket.io for real-time notifications and chat.', 'Morgan Frost'),
('Building a CMS', 'Design reusable content models and admin workflows for a CMS.', 'Taylor Brooks'),
('Securing HTTP Headers', 'Use helmet to protect your app from well-known web vulnerabilities.', 'Jordan Hart'),
('Data Validation', 'Always validate user input on server-side regardless of client checks.', 'Cameron Diaz');

-- Insert sample users (passwords are hashed with bcrypt)
-- Default password for all users: 'password123'
INSERT INTO users (username, email, password) VALUES
('admin', 'admin@blog.com', '$2b$10$KSyEo3HT4UMWAqvno2Efh./waKCcMeTiIskJZAkTfcMUcEh9SfZtW'),
('editor', 'editor@blog.com', '$2b$10$KSyEo3HT4UMWAqvno2Efh./waKCcMeTiIskJZAkTfcMUcEh9SfZtW'),
('author', 'author@blog.com', '$2b$10$KSyEo3HT4UMWAqvno2Efh./waKCcMeTiIskJZAkTfcMUcEh9SfZtW');

-- Insert sample media item
INSERT INTO media (filename, original_name, mimetype, size, path, uploaded_by) VALUES
('sample-image-2026.jpg', 'sample-image.jpg', 'image/jpeg', 102400, 'public/uploads/sample-image-2026.jpg', 'Admin');

-- Insert +20 sample media items for pagination testing
INSERT INTO media (filename, original_name, mimetype, size, path, uploaded_by) VALUES
('sample-1.jpg','sample-1.jpg','image/jpeg',110000,'public/uploads/sample-1.jpg','Admin'),
('sample-2.jpg','sample-2.jpg','image/jpeg',120000,'public/uploads/sample-2.jpg','Admin'),
('sample-3.jpg','sample-3.jpg','image/jpeg',130000,'public/uploads/sample-3.jpg','Admin'),
('sample-4.jpg','sample-4.jpg','image/jpeg',140000,'public/uploads/sample-4.jpg','Admin'),
('sample-5.jpg','sample-5.jpg','image/jpeg',150000,'public/uploads/sample-5.jpg','Admin'),
('sample-6.jpg','sample-6.jpg','image/jpeg',160000,'public/uploads/sample-6.jpg','Admin'),
('sample-7.jpg','sample-7.jpg','image/jpeg',170000,'public/uploads/sample-7.jpg','Admin'),
('sample-8.jpg','sample-8.jpg','image/jpeg',180000,'public/uploads/sample-8.jpg','Admin'),
('sample-9.jpg','sample-9.jpg','image/jpeg',190000,'public/uploads/sample-9.jpg','Admin'),
('sample-10.jpg','sample-10.jpg','image/jpeg',200000,'public/uploads/sample-10.jpg','Admin'),
('sample-11.png','sample-11.png','image/png',210000,'public/uploads/sample-11.png','Admin'),
('sample-12.png','sample-12.png','image/png',220000,'public/uploads/sample-12.png','Admin'),
('sample-13.png','sample-13.png','image/png',230000,'public/uploads/sample-13.png','Admin'),
('sample-14.mp4','sample-14.mp4','video/mp4',2100000,'public/uploads/sample-14.mp4','Admin'),
('sample-15.mp4','sample-15.mp4','video/mp4',2200000,'public/uploads/sample-15.mp4','Admin'),
('sample-16.pdf','sample-16.pdf','application/pdf',300000,'public/uploads/sample-16.pdf','Admin'),
('sample-17.pdf','sample-17.pdf','application/pdf',310000,'public/uploads/sample-17.pdf','Admin'),
('sample-18.txt','sample-18.txt','text/plain',1200,'public/uploads/sample-18.txt','Admin'),
('sample-19.txt','sample-19.txt','text/plain',1400,'public/uploads/sample-19.txt','Admin'),
('sample-20.docx','sample-20.docx','application/vnd.openxmlformats-officedocument.wordprocessingml.document',345000,'public/uploads/sample-20.docx','Admin'),
('sample-21.docx','sample-21.docx','application/vnd.openxmlformats-officedocument.wordprocessingml.document',355000,'public/uploads/sample-21.docx','Admin');