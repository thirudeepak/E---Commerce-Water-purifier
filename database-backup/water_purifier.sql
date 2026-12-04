-- MariaDB dump 10.19  Distrib 10.4.32-MariaDB, for Win64 (AMD64)
--
-- Host: localhost    Database: water_purifier
-- ------------------------------------------------------
-- Server version	10.4.32-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `addresses`
--

DROP TABLE IF EXISTS `addresses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `addresses` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `full_name` varchar(150) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `address_line_1` text NOT NULL,
  `address_line_2` text DEFAULT NULL,
  `city` varchar(100) NOT NULL,
  `state` varchar(100) NOT NULL,
  `pincode` varchar(10) NOT NULL,
  `latitude` decimal(10,8) DEFAULT NULL,
  `longitude` decimal(11,8) DEFAULT NULL,
  `is_default` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `addresses_user_id` (`user_id`),
  KEY `addresses_pincode` (`pincode`),
  CONSTRAINT `addresses_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `addresses`
--

LOCK TABLES `addresses` WRITE;
/*!40000 ALTER TABLE `addresses` DISABLE KEYS */;
INSERT INTO `addresses` VALUES (1,2,'Thiru Deepak Dharavath','+91 9515359963','Plot 42, Green Valley Enclave, Water Works Road',NULL,'Mumbai','Maharashtra','400001',NULL,NULL,1,'2026-11-30 14:31:27','2026-11-30 14:31:27'),(2,4,'thirudealer','thirudealer','Plot 42, Green Valley Enclave, Water Works Road',NULL,'Mumbai','Maharashtra','400001',NULL,NULL,1,'2026-11-30 14:49:40','2026-11-30 14:49:40'),(3,5,'customer@thiru','+91 9515359963','Plot 42, Green Valley Enclave, Water Works Road',NULL,'Mumbai','Maharashtra','400001',NULL,NULL,1,'2026-11-30 15:33:49','2026-11-30 15:33:49'),(4,6,'+91 9515359963','+91 9515359963','Plot 42, Green Valley Enclave, Water Works Road',NULL,'Mumbai','Maharashtra','400001',NULL,NULL,1,'2026-11-30 19:08:36','2026-11-30 19:08:36');
/*!40000 ALTER TABLE `addresses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `brands`
--

DROP TABLE IF EXISTS `brands`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `brands` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  `description` text DEFAULT NULL,
  `logo_url` varchar(512) DEFAULT NULL,
  `status` enum('ACTIVE','INACTIVE') NOT NULL DEFAULT 'ACTIVE',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `brands_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `brands`
--

LOCK TABLES `brands` WRITE;
/*!40000 ALTER TABLE `brands` DISABLE KEYS */;
INSERT INTO `brands` VALUES (1,'Kent RO','Leading healthcare and purification pioneer.','https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?auto=format&fit=crop&w=300&q=80','ACTIVE','2026-11-30 12:09:36','2026-11-30 12:09:36'),(2,'Aquaguard','Eureka Forbes trusted water technology.','https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?auto=format&fit=crop&w=300&q=80','ACTIVE','2026-11-30 12:09:36','2026-11-30 12:09:36'),(3,'Pureit','Hindustan Unilever advanced germ protection.','https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?auto=format&fit=crop&w=300&q=80','ACTIVE','2026-11-30 12:09:36','2026-11-30 12:09:36'),(4,'Havells','Smart electrical and alkaline water solutions.','https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?auto=format&fit=crop&w=300&q=80','ACTIVE','2026-11-30 12:09:36','2026-11-30 12:09:36'),(5,'AO Smith','Premium hot & ambient water purification technology.','https://res.cloudinary.com/secxngqt/image/upload/v1796057195/water_purifier/brands/pee3z4lgyt6vc8fkgg6g.jpg','ACTIVE','2026-11-30 12:09:36','2026-11-30 16:46:35'),(6,'Livpure','Smart IoT enabled water purifiers.','https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?auto=format&fit=crop&w=300&q=80','ACTIVE','2026-11-30 12:09:36','2026-11-30 12:09:36'),(7,'Blue Star','Immunity boosting and commercial cooling solutions.','https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?auto=format&fit=crop&w=300&q=80','ACTIVE','2026-11-30 12:09:36','2026-11-30 12:09:36'),(8,'Filmtec','World standard reverse osmosis membrane technology.','https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?auto=format&fit=crop&w=300&q=80','ACTIVE','2026-11-30 12:09:36','2026-11-30 12:09:36'),(9,'Aqua Pro Spares','Certified industrial grade spares and components.','https://res.cloudinary.com/secxngqt/image/upload/v1796057221/water_purifier/brands/lxlw85zaipkjbjiupdmz.jpg','ACTIVE','2026-11-30 12:09:36','2026-11-30 16:47:01');
/*!40000 ALTER TABLE `brands` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cart_items`
--

DROP TABLE IF EXISTS `cart_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `cart_items` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `cart_id` bigint(20) unsigned NOT NULL,
  `product_id` bigint(20) unsigned NOT NULL,
  `quantity` int(11) NOT NULL DEFAULT 1,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `cart_items_cart_id_product_id` (`cart_id`,`product_id`),
  KEY `cart_items_cart_id` (`cart_id`),
  KEY `cart_items_product_id` (`product_id`),
  CONSTRAINT `cart_items_ibfk_1` FOREIGN KEY (`cart_id`) REFERENCES `carts` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `cart_items_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE NO ACTION ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cart_items`
--

LOCK TABLES `cart_items` WRITE;
/*!40000 ALTER TABLE `cart_items` DISABLE KEYS */;
/*!40000 ALTER TABLE `cart_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `carts`
--

DROP TABLE IF EXISTS `carts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `carts` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`),
  UNIQUE KEY `carts_user_id` (`user_id`),
  CONSTRAINT `carts_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `carts`
--

LOCK TABLES `carts` WRITE;
/*!40000 ALTER TABLE `carts` DISABLE KEYS */;
INSERT INTO `carts` VALUES (1,1,'2026-11-30 12:09:35','2026-11-30 12:09:35'),(2,2,'2026-11-30 14:30:04','2026-11-30 14:30:04'),(3,3,'2026-11-30 14:39:55','2026-11-30 14:39:55'),(4,4,'2026-11-30 14:49:39','2026-11-30 14:49:39'),(5,5,'2026-11-30 15:33:07','2026-11-30 15:33:07'),(6,6,'2026-11-30 17:33:18','2026-11-30 17:33:18'),(7,7,'2026-11-30 17:36:35','2026-11-30 17:36:35');
/*!40000 ALTER TABLE `carts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `categories` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  `slug` varchar(180) NOT NULL,
  `description` text DEFAULT NULL,
  `image_url` varchar(512) DEFAULT NULL,
  `status` enum('ACTIVE','INACTIVE') NOT NULL DEFAULT 'ACTIVE',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`),
  UNIQUE KEY `categories_slug` (`slug`),
  KEY `categories_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,'Water Purifiers','water-purifiers','Comprehensive domestic and commercial RO, UV, UF, and Alkaline water purification systems.','https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=800&q=80','ACTIVE','2026-11-30 12:09:36','2026-11-30 12:09:36'),(2,'Water Dispensers','water-dispensers','Floor standing and countertop water dispensers with instant hot, cold, and ambient dispensing.','https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80','ACTIVE','2026-11-30 12:09:36','2026-11-30 12:09:36'),(3,'RO Pumps','ro-pumps','Heavy duty booster pumps for reverse osmosis systems operating at optimal PSI and flow rates.','https://res.cloudinary.com/secxngqt/image/upload/v1796057165/water_purifier/categories/kmi7ymlebmho28tbaszz.jpg','ACTIVE','2026-11-30 12:09:36','2026-11-30 16:46:05'),(4,'RO Membranes','ro-membranes','High rejection thin-film composite (TFC) reverse osmosis membranes for TDS reduction.','https://res.cloudinary.com/secxngqt/image/upload/v1796057075/water_purifier/categories/sfndosfkmlmggqevd0x1.jpg','ACTIVE','2026-11-30 12:09:36','2026-11-30 16:44:35'),(5,'Sediment Filters','sediment-filters','Polypropylene spun and wound depth sediment cartridges for particulate and silt filtration.','https://res.cloudinary.com/secxngqt/image/upload/v1796057417/water_purifier/categories/rp0ktlqgca1vyoecixoz.jpg','ACTIVE','2026-11-30 12:09:36','2026-11-30 16:50:17'),(6,'Carbon Filters','carbon-filters','Activated coconut shell carbon blocks and inline cartridges for chlorine and odor removal.','https://res.cloudinary.com/secxngqt/image/upload/v1796057062/water_purifier/categories/ewacl7ccgp4yaxqxe0oz.jpg','ACTIVE','2026-11-30 12:09:36','2026-11-30 16:44:22'),(7,'UV Lamps','uv-lamps','Ultraviolet germicidal lamps and quartz sleeves for chemical-free disinfection.','https://images.unsplash.com/photo-1517420704952-d9f39e95b43e?auto=format&fit=crop&w=800&q=80','ACTIVE','2026-11-30 12:09:36','2026-11-30 12:09:36'),(8,'Spares & Accessories','spares-and-accessories','SMPS adapters, solenoid valves, float switches, pressure tanks, fittings, and food-grade tubing.','https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80','ACTIVE','2026-11-30 12:09:36','2026-11-30 12:09:36');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dealer_documents`
--

DROP TABLE IF EXISTS `dealer_documents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `dealer_documents` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `dealer_id` bigint(20) unsigned NOT NULL,
  `document_type` varchar(100) NOT NULL,
  `file_url` varchar(512) NOT NULL,
  `cloudinary_public_id` varchar(255) DEFAULT NULL,
  `verification_status` enum('PENDING','VERIFIED','REJECTED') NOT NULL DEFAULT 'PENDING',
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `dealer_documents_dealer_id` (`dealer_id`),
  KEY `dealer_documents_verification_status` (`verification_status`),
  CONSTRAINT `dealer_documents_ibfk_1` FOREIGN KEY (`dealer_id`) REFERENCES `dealer_profiles` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dealer_documents`
--

LOCK TABLES `dealer_documents` WRITE;
/*!40000 ALTER TABLE `dealer_documents` DISABLE KEYS */;
/*!40000 ALTER TABLE `dealer_documents` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dealer_profiles`
--

DROP TABLE IF EXISTS `dealer_profiles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `dealer_profiles` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `business_name` varchar(255) NOT NULL,
  `owner_name` varchar(150) NOT NULL,
  `gst_number` varchar(30) DEFAULT NULL,
  `business_phone` varchar(20) NOT NULL,
  `business_email` varchar(255) NOT NULL,
  `business_address` text NOT NULL,
  `city` varchar(100) NOT NULL,
  `state` varchar(100) NOT NULL,
  `pincode` varchar(10) NOT NULL,
  `approval_status` enum('PENDING','APPROVED','REJECTED','SUSPENDED') NOT NULL DEFAULT 'PENDING',
  `rejection_reason` text DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`),
  UNIQUE KEY `dealer_profiles_user_id` (`user_id`),
  KEY `dealer_profiles_approval_status` (`approval_status`),
  KEY `dealer_profiles_gst_number` (`gst_number`),
  CONSTRAINT `dealer_profiles_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dealer_profiles`
--

LOCK TABLES `dealer_profiles` WRITE;
/*!40000 ALTER TABLE `dealer_profiles` DISABLE KEYS */;
INSERT INTO `dealer_profiles` VALUES (1,2,'Apex water services','thirudealer',NULL,'+91 9515359963','drivethiru14@gmail.com','Water services @ Aqua','Hyderabad, Telangana, India','Telangana','5000082','REJECTED','Incomplete or unverified business tax information.','2026-11-30 14:37:42','2026-11-30 17:32:43'),(2,3,'drivethiru14','drivethiru14',NULL,'','drivethiru14@gmail.com','Address pending','City','State','000000','REJECTED','Incomplete or unverified business tax information.','2026-11-30 14:39:55','2026-11-30 14:45:27'),(3,4,'thirudealer','thirudealer',NULL,'thirudealer','phone_1796050179207@aquapure.local','Address pending','City','State','000000','REJECTED','Incomplete or unverified business tax information.','2026-11-30 14:49:39','2026-11-30 15:20:29'),(4,5,'Aqua @ Apex RO','dealer@thiru',NULL,'','drivethiru14@gmail.com','11-09-888/1/A/13','Chennai','Tamilnadu','600001','REJECTED','Incomplete or unverified business tax information.','2026-11-30 17:23:20','2026-11-30 17:32:33'),(5,7,'dealer','dealer',NULL,'','dealer@waterpurifier.local','Address pending','City','State','000000','APPROVED',NULL,'2026-11-30 17:36:35','2026-11-30 17:36:44');
/*!40000 ALTER TABLE `dealer_profiles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `device_tokens`
--

DROP TABLE IF EXISTS `device_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `device_tokens` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `fcm_token` varchar(512) NOT NULL,
  `platform` varchar(30) NOT NULL DEFAULT 'ANDROID',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `device_tokens_user_id` (`user_id`),
  KEY `device_tokens_fcm_token` (`fcm_token`),
  CONSTRAINT `device_tokens_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `device_tokens`
--

LOCK TABLES `device_tokens` WRITE;
/*!40000 ALTER TABLE `device_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `device_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `marketing_posts`
--

DROP TABLE IF EXISTS `marketing_posts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `marketing_posts` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `product_id` bigint(20) unsigned NOT NULL,
  `caption` text NOT NULL,
  `hashtags` text DEFAULT NULL,
  `image_url` varchar(512) NOT NULL,
  `cloudinary_public_id` varchar(255) DEFAULT NULL,
  `scheduled_at` datetime DEFAULT NULL,
  `published_at` datetime DEFAULT NULL,
  `status` enum('PENDING','PROCESSING','PUBLISHED','FAILED') NOT NULL DEFAULT 'PENDING',
  `platform_post_id` varchar(128) DEFAULT NULL,
  `error_message` text DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `marketing_posts_product_id` (`product_id`),
  KEY `marketing_posts_status` (`status`),
  KEY `marketing_posts_scheduled_at` (`scheduled_at`),
  KEY `marketing_posts_published_at` (`published_at`),
  CONSTRAINT `marketing_posts_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `marketing_posts`
--

LOCK TABLES `marketing_posts` WRITE;
/*!40000 ALTER TABLE `marketing_posts` DISABLE KEYS */;
/*!40000 ALTER TABLE `marketing_posts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `notifications` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `title` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `type` varchar(50) NOT NULL DEFAULT 'GENERAL',
  `reference_id` varchar(64) DEFAULT NULL,
  `read_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `notifications_user_id` (`user_id`),
  KEY `notifications_type` (`type`),
  KEY `notifications_read_at` (`read_at`),
  CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=27 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
INSERT INTO `notifications` VALUES (1,2,'Dealership Application Approved! 🎉','Congratulations! Your dealership for \"Apex water services\" is approved. Wholesale catalog pricing is now unlocked.','DEALER','1',NULL,'2026-11-30 14:38:11'),(2,2,'Dealership Application Update','Your dealership application for \"Apex water services\" could not be approved at this time: Incomplete or unverified business tax information.','DEALER','1',NULL,'2026-11-30 14:45:22'),(3,3,'Dealership Application Update','Your dealership application for \"drivethiru14\" could not be approved at this time: Incomplete or unverified business tax information.','DEALER','2',NULL,'2026-11-30 14:45:27'),(4,2,'Dealership Application Approved! 🎉','Congratulations! Your dealership for \"Apex water services\" is approved. Wholesale catalog pricing is now unlocked.','DEALER','1',NULL,'2026-11-30 14:49:04'),(5,4,'Dealership Application Approved! 🎉','Congratulations! Your dealership for \"thirudealer\" is approved. Wholesale catalog pricing is now unlocked.','DEALER','3',NULL,'2026-11-30 14:50:12'),(6,4,'Order Placed #ORD-20261130-9306','Your order for ₹12050 has been received. Complete test payment to confirm.','ORDER','1',NULL,'2026-11-30 14:56:41'),(7,4,'Payment Confirmed #ORD-20261130-9306','Your payment of ₹12050.00 was successfully verified via Razorpay. Your order is now confirmed!','ORDER','1',NULL,'2026-11-30 14:57:41'),(8,2,'Dealership Application Update','Your dealership application for \"Apex water services\" could not be approved at this time: Incomplete or unverified business tax information.','DEALER','1',NULL,'2026-11-30 15:19:16'),(9,4,'Dealership Application Update','Your dealership application for \"thirudealer\" could not be approved at this time: Incomplete or unverified business tax information.','DEALER','3',NULL,'2026-11-30 15:20:29'),(10,2,'Order Placed #ORD-20261130-6473','Your order for ₹698 has been received. Complete test payment to confirm.','ORDER','2',NULL,'2026-11-30 15:21:25'),(11,2,'Payment Confirmed #ORD-20261130-6473','Your payment of ₹698.00 was successfully verified via Razorpay. Your order is now confirmed!','ORDER','2',NULL,'2026-11-30 15:21:54'),(12,2,'Dealership Application Approved! 🎉','Congratulations! Your dealership for \"Apex water services\" is approved. Wholesale catalog pricing is now unlocked.','DEALER','1',NULL,'2026-11-30 15:25:10'),(13,5,'Order Placed #ORD-20261130-8915','Your order for ₹1047 has been received. Complete test payment to confirm.','ORDER','3',NULL,'2026-11-30 15:33:58'),(14,5,'Payment Confirmed #ORD-20261130-8915','Your payment of ₹1047.00 was successfully verified via Razorpay. Your order is now confirmed!','ORDER','3',NULL,'2026-11-30 15:34:38'),(15,5,'Order Placed #ORD-20261130-7600','Your order for ₹2000 has been received. Complete test payment to confirm.','ORDER','4',NULL,'2026-11-30 16:54:58'),(16,5,'Payment Confirmed #ORD-20261130-7600','Your payment of ₹2000.00 was successfully verified via Razorpay. Your order is now confirmed!','ORDER','4',NULL,'2026-11-30 16:55:21'),(17,5,'Dealership Application Approved! 🎉','Congratulations! Your dealership for \"Aqua @ Apex RO\" is approved. Wholesale catalog pricing is now unlocked.','DEALER','4',NULL,'2026-11-30 17:23:28'),(18,5,'Order Placed #ORD-20261130-4272','Your order for ₹7000 has been received. Complete test payment to confirm.','ORDER','5',NULL,'2026-11-30 17:24:46'),(19,5,'Payment Confirmed #ORD-20261130-4272','Your payment of ₹7000.00 was successfully verified via Razorpay. Your order is now confirmed!','ORDER','5',NULL,'2026-11-30 17:25:08'),(20,5,'Dealership Application Update','Your dealership application for \"Aqua @ Apex RO\" could not be approved at this time: Incomplete or unverified business tax information.','DEALER','4',NULL,'2026-11-30 17:32:33'),(22,7,'Dealership Application Approved! 🎉','Congratulations! Your dealership for \"dealer\" is approved. Wholesale catalog pricing is now unlocked.','DEALER','5',NULL,'2026-11-30 17:36:44'),(23,6,'Order Placed #ORD-20261130-1275','Your order for ₹598 has been received. Complete test payment to confirm.','ORDER','6',NULL,'2026-11-30 19:08:42'),(24,6,'Payment Confirmed #ORD-20261130-1275','Your payment of ₹598.00 was successfully verified via Razorpay. Your order is now confirmed!','ORDER','6',NULL,'2026-11-30 19:09:09'),(25,6,'Order Placed #ORD-20261130-2272','Your order for ₹2000 has been received. Complete test payment to confirm.','ORDER','7',NULL,'2026-11-30 19:28:40'),(26,6,'Payment Confirmed #ORD-20261130-2272','Your payment of ₹2000.00 was successfully verified via Razorpay. Your order is now confirmed!','ORDER','7',NULL,'2026-11-30 19:29:07');
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_items`
--

DROP TABLE IF EXISTS `order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `order_items` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `order_id` bigint(20) unsigned NOT NULL,
  `product_id` bigint(20) unsigned DEFAULT NULL,
  `product_name` varchar(255) NOT NULL,
  `product_sku` varchar(64) NOT NULL,
  `unit_price` decimal(10,2) NOT NULL,
  `quantity` int(11) NOT NULL,
  `subtotal` decimal(10,2) NOT NULL,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `order_items_order_id` (`order_id`),
  KEY `order_items_product_id` (`product_id`),
  CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
INSERT INTO `order_items` VALUES (1,1,45,'Electronic UV Lamp Ballast Choke with LED Indicator 11W','UV-CHOKE-BALLAST',200.00,1,200.00,'2026-11-30 14:56:41'),(2,1,23,'Original Dow Filmtec 75 GPD TFC RO Membrane','MEM-FLM-BW60-75',1550.00,2,3100.00,'2026-11-30 14:56:41'),(3,1,52,'Automatic 18-Second RO Membrane Auto-Flush Flow Restrictor Valve','SPR-AUTO-FLUSH-SV',290.00,10,2900.00,'2026-11-30 14:56:41'),(4,1,51,'10-Metre Food Grade 1/4 Inch White RO Water Pipe Roll','SPR-TUBE-ROLL-10M',120.00,5,600.00,'2026-11-30 14:56:41'),(5,1,50,'Assorted 20-Piece RO Quick Push-Fit Connector Kit','SPR-FITTINGS-KIT-20',210.00,25,5250.00,'2026-11-30 14:56:41'),(6,2,47,'24V DC Brass / ABS Solenoid Valve (Auto Shut-Off)','SPR-SV-24V-AUTO',349.00,2,698.00,'2026-11-30 15:21:24'),(7,3,45,'Electronic UV Lamp Ballast Choke with LED Indicator 11W','UV-CHOKE-BALLAST',349.00,3,1047.00,'2026-11-30 15:33:58'),(8,4,53,'10-Metre Food Grade 1/4 Inch White RO Water Pipe Roll','10',500.00,4,2000.00,'2026-11-30 16:54:58'),(9,5,53,'10-Metre Food Grade 1/4 Inch White RO Water Pipe Roll','10',200.00,35,7000.00,'2026-11-30 17:24:46'),(10,6,52,'Automatic 18-Second RO Membrane Auto-Flush Flow Restrictor Valve','SPR-AUTO-FLUSH-SV',499.00,1,499.00,'2026-11-30 19:08:41'),(11,7,53,'10-Metre Food Grade 1/4 Inch White RO Water Pipe Roll','10',500.00,4,2000.00,'2026-11-30 19:28:40');
/*!40000 ALTER TABLE `order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_status_history`
--

DROP TABLE IF EXISTS `order_status_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `order_status_history` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `order_id` bigint(20) unsigned NOT NULL,
  `old_status` varchar(50) DEFAULT NULL,
  `new_status` varchar(50) NOT NULL,
  `changed_by` bigint(20) unsigned DEFAULT NULL,
  `remarks` text DEFAULT NULL,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `order_status_history_order_id` (`order_id`),
  KEY `order_status_history_changed_by` (`changed_by`),
  CONSTRAINT `order_status_history_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `order_status_history_ibfk_2` FOREIGN KEY (`changed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_status_history`
--

LOCK TABLES `order_status_history` WRITE;
/*!40000 ALTER TABLE `order_status_history` DISABLE KEYS */;
INSERT INTO `order_status_history` VALUES (1,1,NULL,'PENDING',4,'Order placed by user. Awaiting payment / confirmation.','2026-11-30 14:56:41'),(2,1,'PENDING','CONFIRMED',4,'Payment verified via Razorpay. Payment ID: pay_U6Qa0JnIDf57P7','2026-11-30 14:57:41'),(3,2,NULL,'PENDING',2,'Order placed by user. Awaiting payment / confirmation.','2026-11-30 15:21:24'),(4,2,'PENDING','CONFIRMED',2,'Payment verified via Razorpay. Payment ID: pay_U6QzaU03ZSHsZA','2026-11-30 15:21:54'),(5,3,NULL,'PENDING',5,'Order placed by user. Awaiting payment / confirmation.','2026-11-30 15:33:58'),(6,3,'PENDING','CONFIRMED',5,'Payment verified via Razorpay. Payment ID: pay_U6RCuKLesYWXEc','2026-11-30 15:34:38'),(7,4,NULL,'PENDING',5,'Order placed by user. Awaiting payment / confirmation.','2026-11-30 16:54:58'),(8,4,'PENDING','CONFIRMED',5,'Payment verified via Razorpay. Payment ID: pay_U6SaKh4E7Bwfdn','2026-11-30 16:55:21'),(9,5,NULL,'PENDING',5,'Order placed by user. Awaiting payment / confirmation.','2026-11-30 17:24:46'),(10,5,'PENDING','CONFIRMED',5,'Payment verified via Razorpay. Payment ID: pay_U6T5l3VVI1TmsL','2026-11-30 17:25:08'),(11,6,NULL,'PENDING',6,'Order placed by user. Awaiting payment / confirmation.','2026-11-30 19:08:41'),(12,6,'PENDING','CONFIRMED',6,'Payment verified via Razorpay. Payment ID: pay_U6UreG3Ob56XNZ','2026-11-30 19:09:09'),(13,7,NULL,'PENDING',6,'Order placed by user. Awaiting payment / confirmation.','2026-11-30 19:28:40'),(14,7,'PENDING','CONFIRMED',6,'Payment verified via Razorpay. Payment ID: pay_U6VCjs4OW4t8N5','2026-11-30 19:29:07');
/*!40000 ALTER TABLE `order_status_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `orders` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `order_number` varchar(64) NOT NULL,
  `user_id` bigint(20) unsigned NOT NULL,
  `address_id` bigint(20) unsigned NOT NULL,
  `order_type` enum('CUSTOMER','DEALER') NOT NULL DEFAULT 'CUSTOMER',
  `subtotal` decimal(10,2) NOT NULL DEFAULT 0.00,
  `discount_amount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `delivery_charge` decimal(10,2) NOT NULL DEFAULT 0.00,
  `total_amount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `order_status` enum('PENDING','CONFIRMED','PROCESSING','SHIPPED','DELIVERED','CANCELLED') NOT NULL DEFAULT 'PENDING',
  `payment_status` enum('PENDING','PAID','FAILED','REFUNDED') NOT NULL DEFAULT 'PENDING',
  `notes` text DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `order_number` (`order_number`),
  UNIQUE KEY `orders_order_number` (`order_number`),
  KEY `address_id` (`address_id`),
  KEY `orders_user_id` (`user_id`),
  KEY `orders_order_type` (`order_type`),
  KEY `orders_order_status` (`order_status`),
  KEY `orders_payment_status` (`payment_status`),
  CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `orders_ibfk_2` FOREIGN KEY (`address_id`) REFERENCES `addresses` (`id`) ON DELETE NO ACTION ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (1,'ORD-20261130-9306',4,2,'DEALER',12050.00,0.00,0.00,12050.00,'CONFIRMED','PAID','Priority residential delivery','2026-11-30 14:56:41','2026-11-30 14:57:41'),(2,'ORD-20261130-6473',2,1,'DEALER',698.00,0.00,0.00,698.00,'CONFIRMED','PAID','Priority residential delivery','2026-11-30 15:21:24','2026-11-30 15:21:54'),(3,'ORD-20261130-8915',5,3,'CUSTOMER',1047.00,0.00,0.00,1047.00,'CONFIRMED','PAID','Priority residential delivery','2026-11-30 15:33:58','2026-11-30 15:34:38'),(4,'ORD-20261130-7600',5,3,'CUSTOMER',2000.00,0.00,0.00,2000.00,'CONFIRMED','PAID','Priority residential delivery','2026-11-30 16:54:58','2026-11-30 16:55:21'),(5,'ORD-20261130-4272',5,3,'DEALER',7000.00,0.00,0.00,7000.00,'CONFIRMED','PAID','Wholesale Dealer Purchase Order','2026-11-30 17:24:46','2026-11-30 17:25:08'),(6,'ORD-20261130-1275',6,4,'CUSTOMER',499.00,0.00,99.00,598.00,'CONFIRMED','PAID','Priority residential delivery','2026-11-30 19:08:41','2026-11-30 19:09:09'),(7,'ORD-20261130-2272',6,4,'CUSTOMER',2000.00,0.00,0.00,2000.00,'CONFIRMED','PAID','Priority residential delivery','2026-11-30 19:28:40','2026-11-30 19:29:07');
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payments`
--

DROP TABLE IF EXISTS `payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `payments` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `order_id` bigint(20) unsigned NOT NULL,
  `provider` varchar(50) NOT NULL DEFAULT 'RAZORPAY',
  `razorpay_order_id` varchar(128) DEFAULT NULL,
  `razorpay_payment_id` varchar(128) DEFAULT NULL,
  `amount` decimal(10,2) NOT NULL,
  `currency` varchar(10) NOT NULL DEFAULT 'INR',
  `status` enum('PENDING','SUCCESS','FAILED','REFUNDED') NOT NULL DEFAULT 'PENDING',
  `signature_verified_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `payments_order_id` (`order_id`),
  KEY `payments_razorpay_order_id` (`razorpay_order_id`),
  KEY `payments_razorpay_payment_id` (`razorpay_payment_id`),
  KEY `payments_status` (`status`),
  CONSTRAINT `payments_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payments`
--

LOCK TABLES `payments` WRITE;
/*!40000 ALTER TABLE `payments` DISABLE KEYS */;
INSERT INTO `payments` VALUES (1,1,'RAZORPAY','order_U6QZKVaGOVujje','pay_U6Qa0JnIDf57P7',12050.00,'INR','SUCCESS','2026-11-30 14:57:41','2026-11-30 14:56:45','2026-11-30 14:57:41'),(2,2,'RAZORPAY','order_U6QzPAymRV7LYO','pay_U6QzaU03ZSHsZA',698.00,'INR','SUCCESS','2026-11-30 15:21:54','2026-11-30 15:21:26','2026-11-30 15:21:54'),(3,3,'RAZORPAY','order_U6RCfcDU00dJpr','pay_U6RCuKLesYWXEc',1047.00,'INR','SUCCESS','2026-11-30 15:34:38','2026-11-30 15:34:00','2026-11-30 15:34:38'),(4,4,'RAZORPAY','order_U6SaEAbDzkXxbG','pay_U6SaKh4E7Bwfdn',2000.00,'INR','SUCCESS','2026-11-30 16:55:21','2026-11-30 16:54:59','2026-11-30 16:55:21'),(5,5,'RAZORPAY','order_U6T5gjxpUBneCa','pay_U6T5l3VVI1TmsL',7000.00,'INR','SUCCESS','2026-11-30 17:25:08','2026-11-30 17:24:46','2026-11-30 17:25:08'),(6,6,'RAZORPAY','order_U6UrTugA2BF43q','pay_U6UreG3Ob56XNZ',598.00,'INR','SUCCESS','2026-11-30 19:09:09','2026-11-30 19:08:42','2026-11-30 19:09:09'),(7,7,'RAZORPAY','order_U6VCZlElIxS2jm','pay_U6VCjs4OW4t8N5',2000.00,'INR','SUCCESS','2026-11-30 19:29:07','2026-11-30 19:28:41','2026-11-30 19:29:07');
/*!40000 ALTER TABLE `payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_attributes`
--

DROP TABLE IF EXISTS `product_attributes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `product_attributes` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `product_id` bigint(20) unsigned NOT NULL,
  `attribute_name` varchar(100) NOT NULL,
  `attribute_value` text NOT NULL,
  PRIMARY KEY (`id`),
  KEY `product_attributes_product_id` (`product_id`),
  KEY `product_attributes_attribute_name` (`attribute_name`),
  CONSTRAINT `product_attributes_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=144 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_attributes`
--

LOCK TABLES `product_attributes` WRITE;
/*!40000 ALTER TABLE `product_attributes` DISABLE KEYS */;
INSERT INTO `product_attributes` VALUES (1,1,'Purification Technology','RO + UV + UF + TDS Control'),(2,1,'Storage Capacity','9 Litres'),(3,1,'Purification Capacity','20 L/hr'),(4,1,'Max Operating TDS','2000 ppm'),(5,1,'Warranty','1 Year Comprehensive + 3 Years Service'),(6,2,'Purification Technology','RO + UV + MTDS + Active Copper'),(7,2,'Storage Capacity','8.5 Litres'),(8,2,'Purification Stages','8 Stages'),(9,2,'Power Consumption','45W'),(10,3,'Purification Technology','RO + UV + MF + Copper Charge'),(11,3,'Storage Capacity','8 Litres'),(12,3,'Dispensing Modes','Copper & Regular Mineral'),(13,3,'Filter Life','6000 Litres'),(14,4,'Purification Technology','RO + SCMT + Instant Hot'),(15,4,'Storage Capacity','10 Litres'),(16,4,'Hot Water Output','Up to 80°C'),(17,4,'Water Recovery','Advanced 55% Recovery'),(18,5,'Purification Technology','RO + UV + Alkaline Cartridge'),(19,5,'Storage Capacity','7 Litres'),(20,5,'Water pH Level','8.0 - 8.5'),(21,6,'Purification Technology','RO + UV + Mineralizer'),(22,6,'Storage Capacity','7 Litres'),(23,6,'Purification Speed','15 L/hr'),(24,7,'Purification Technology','RO + UV + UF'),(25,7,'Storage Capacity','8 Litres'),(26,7,'Tank Material','Food Grade ABS'),(27,8,'Mounting Type','Under-The-Sink / Concealed'),(28,8,'Purification Technology','RO + UV + Taste Enhancer'),(29,8,'Hydrostatic Tank','8 Litres Pressurized'),(30,9,'Mounting','Countertop or Wall Mount'),(31,9,'Detachable Tank','Yes (Easy Cleaning)'),(32,9,'Purification Stages','7 Stages'),(33,10,'Water Recovery','60% Eco Saver'),(34,10,'Storage Capacity','10 Litres'),(35,10,'TDS Reduction','Up to 90%'),(36,11,'Flow Rate','50 Litres / Hour'),(37,11,'Booster Pumps','2 x 150 GPD Heavy Duty'),(38,11,'Membranes','2 x 100 GPD Vontron'),(39,12,'Control Panel','Capacitive Touch Screen'),(40,12,'Storage Capacity','8.5 Litres'),(41,12,'Auto Self-Diagnostic','Yes'),(42,13,'Taps','3 (Hot, Cold, Normal)'),(43,13,'Cooling Cabinet','14 Litres Refrigerator'),(44,13,'Cooling Capacity','3 L/hr at 10°C'),(45,13,'Heating Capacity','5 L/hr at 85°C'),(46,14,'Form Factor','Table Top / Countertop'),(47,14,'Cooling Technology','Tropicalized Compressor'),(48,14,'Power Rating','500W Heating / 80W Cooling'),(49,15,'Loading Style','Bottom Loading (Easy Access)'),(50,15,'Child Lock','Yes (Hot Tap)'),(51,15,'Cabinet Finish','Stainless Steel & ABS'),(52,16,'Tank Material','SS304 Food Grade Stainless Steel'),(53,16,'Refrigerant','Eco-Friendly R134a'),(54,17,'Type','Direct POU (Point of Use)'),(55,17,'Internal Filtration','Sediment + Pre-Carbon + RO + UV'),(56,18,'Voltage','24V DC'),(57,18,'Capacity','75 GPD'),(58,18,'Working Pressure','125 PSI'),(59,18,'Current','1.2 Amps'),(60,19,'Capacity','100 GPD'),(61,19,'Operating Voltage','24V / 36V DC'),(62,19,'Peak Pressure','135 PSI'),(63,20,'Capacity','150 GPD'),(64,20,'Voltage','36V DC'),(65,20,'Current','2.0 Amps'),(66,21,'Capacity','300 GPD'),(67,21,'Voltage','48V DC'),(68,21,'Flow Rate','3.0 L/min'),(69,22,'Compatibility','75 GPD & 100 GPD Pumps'),(70,22,'Includes','Diaphragm, Valve Plate, Screws'),(71,23,'Salt Rejection','98% Stabilized'),(72,23,'Output','75 Gallons/Day (~12 L/hr)'),(73,23,'Operating TDS','Up to 2500 ppm'),(74,24,'Output','100 Gallons/Day'),(75,24,'Material','Polyamide Thin-Film Composite'),(76,24,'Salt Rejection','97%'),(77,25,'Operating Type','Ultra Low Pressure (ULP)'),(78,25,'Capacity','75 GPD'),(79,26,'Technology','Anti-Fouling TFC Layer'),(80,26,'Capacity','80 GPD'),(81,27,'Dimension','3012 Size'),(82,27,'Capacity','300 GPD'),(83,27,'Salt Rejection','98.5%'),(84,28,'Pressure Rating','Up to 250 PSI Burst Proof'),(85,28,'Fits','50/75/80/100 GPD Standard Membranes'),(86,29,'Micron Rating','5 Micron'),(87,29,'Length','10 Inch Standard Pre-Filter'),(88,29,'Material','100% Polypropylene'),(89,30,'Type','String Wound Depth Filter'),(90,30,'Micron Rating','5 Micron'),(91,31,'Type','Inline Sediment Filter'),(92,31,'Life','Up to 6000 Litres'),(93,32,'Compatibility','All Kent RO Models'),(94,32,'Filter Media','Spun Polypropylene'),(95,33,'Size','20 Inch x 4.5 Inch (Big Blue)'),(96,33,'Flow Rate','Up to 30 GPM'),(97,34,'Port Size','1/4 Inch Brass Thread'),(98,34,'Body','High Transparency Food Grade Polycarbonate'),(99,35,'Carbon Source','Activated Coconut Shell'),(100,35,'Iodine Value','1100 mg/g'),(101,35,'Length','10 Inch Standard'),(102,36,'Type','GAC (Granular Activated Carbon)'),(103,36,'Chlorine Reduction','Over 95%'),(104,37,'Feature','Silver Impregnated Bacteriostatic Carbon'),(105,37,'Life','6000 Litres'),(106,38,'Stage','Post-RO Polishing Filter'),(107,38,'Connection','1/4 Inch Push Fit'),(108,39,'Mineral Additions','Ca, Mg, K, Na'),(109,39,'pH Enhancement','7.5 to 8.5'),(110,40,'Active Ingredients','99.9% Pure Copper & Zinc'),(111,40,'Installation','Final Inline Stage'),(112,41,'Power','11 Watts'),(113,41,'Wavelength','253.7 nm UV-C'),(114,41,'Base','4-Pin Single Ended'),(115,41,'Lifespan','9000 Operating Hours'),(116,42,'Power','16 Watts'),(117,42,'Usage','Commercial RO & Water Dispensers'),(118,43,'Chamber Material','SS304 Food Grade Stainless Steel'),(119,43,'Inlet/Outlet','1/4 Inch Push Fit'),(120,44,'Material','Pure Fused Quartz'),(121,44,'UV Transmittance','> 92%'),(122,45,'Voltage Input','220V - 240V AC'),(123,45,'Failure Alert','Buzzer & Red Indicator'),(124,46,'Output Voltage','24V DC @ 2.5 Amps'),(125,46,'Surge Protection','Up to 300V AC'),(126,47,'Voltage','24V DC'),(127,47,'Connection','1/4 Inch Push Fit'),(128,47,'Body','Corrosion Proof Virgin ABS'),(129,48,'Measurement Range','0 - 9990 ppm'),(130,48,'Accuracy','± 2%'),(131,48,'Battery','2 x 1.5V Button Cell Included'),(132,49,'Capacity','8 Litres (2.2 Gallons)'),(133,49,'Pre-charge Pressure','7 PSI'),(134,49,'Diaphragm','High Grade Butyl'),(135,50,'Quantity','20 Pieces'),(136,50,'Size','1/4 Inch Standard Food Grade'),(137,51,'Length','10 Metres'),(138,51,'Outer Diameter','1/4 Inch (6.35 mm)'),(139,51,'Burst Pressure','230 PSI'),(140,52,'Flush Duration','18 Seconds on startup'),(141,52,'Integrated Restrictor','FR 450 cc'),(142,53,'Purification Technology','RO + UV + UF'),(143,53,'Warranty','1 Year Comprehensive');
/*!40000 ALTER TABLE `product_attributes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_images`
--

DROP TABLE IF EXISTS `product_images`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `product_images` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `product_id` bigint(20) unsigned NOT NULL,
  `image_url` varchar(512) NOT NULL,
  `cloudinary_public_id` varchar(255) DEFAULT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `product_images_product_id` (`product_id`),
  KEY `product_images_sort_order` (`sort_order`),
  CONSTRAINT `product_images_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=53 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_images`
--

LOCK TABLES `product_images` WRITE;
/*!40000 ALTER TABLE `product_images` DISABLE KEYS */;
INSERT INTO `product_images` VALUES (1,1,'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:36'),(2,2,'https://images.unsplash.com/photo-1584634731339-252c581abfc5?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:36'),(3,3,'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:36'),(4,4,'https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:36'),(5,5,'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:36'),(6,6,'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:36'),(7,7,'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:36'),(8,8,'https://images.unsplash.com/photo-1584634731339-252c581abfc5?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:36'),(9,9,'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:36'),(10,10,'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:36'),(11,11,'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:36'),(12,12,'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:36'),(13,13,'https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:36'),(14,14,'https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:36'),(15,15,'https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:36'),(16,16,'https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:36'),(17,17,'https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:36'),(18,18,'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:36'),(19,19,'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:36'),(20,20,'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:36'),(21,21,'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:36'),(22,22,'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:36'),(23,23,'https://images.unsplash.com/photo-1584634731339-252c581abfc5?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:36'),(24,24,'https://images.unsplash.com/photo-1584634731339-252c581abfc5?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:36'),(25,25,'https://images.unsplash.com/photo-1584634731339-252c581abfc5?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:36'),(26,26,'https://images.unsplash.com/photo-1584634731339-252c581abfc5?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:36'),(27,27,'https://images.unsplash.com/photo-1584634731339-252c581abfc5?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:36'),(28,28,'https://images.unsplash.com/photo-1584634731339-252c581abfc5?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:36'),(29,29,'https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:36'),(30,30,'https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:36'),(31,31,'https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:36'),(32,32,'https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:36'),(33,33,'https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:37'),(34,34,'https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:37'),(35,35,'https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:37'),(36,36,'https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:37'),(37,37,'https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:37'),(38,38,'https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:37'),(39,39,'https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:37'),(40,40,'https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:37'),(41,41,'https://images.unsplash.com/photo-1517420704952-d9f39e95b43e?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:37'),(42,42,'https://images.unsplash.com/photo-1517420704952-d9f39e95b43e?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:37'),(43,43,'https://images.unsplash.com/photo-1517420704952-d9f39e95b43e?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:37'),(44,44,'https://images.unsplash.com/photo-1517420704952-d9f39e95b43e?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:37'),(45,45,'https://images.unsplash.com/photo-1517420704952-d9f39e95b43e?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:37'),(46,46,'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:37'),(47,47,'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:37'),(48,48,'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:37'),(49,49,'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:37'),(50,50,'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:37'),(51,51,'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:37'),(52,52,'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',NULL,1,'2026-11-30 12:09:37');
/*!40000 ALTER TABLE `product_images` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `products` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `category_id` bigint(20) unsigned NOT NULL,
  `brand_id` bigint(20) unsigned DEFAULT NULL,
  `sku` varchar(64) NOT NULL,
  `name` varchar(255) NOT NULL,
  `slug` varchar(280) NOT NULL,
  `description` text DEFAULT NULL,
  `retail_price` decimal(10,2) NOT NULL,
  `dealer_price` decimal(10,2) NOT NULL,
  `stock_quantity` int(11) NOT NULL DEFAULT 0,
  `product_type` varchar(50) NOT NULL DEFAULT 'PHYSICAL',
  `status` enum('ACTIVE','INACTIVE','OUT_OF_STOCK') NOT NULL DEFAULT 'ACTIVE',
  `image_url` varchar(512) DEFAULT NULL,
  `cloudinary_public_id` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `sku` (`sku`),
  UNIQUE KEY `slug` (`slug`),
  UNIQUE KEY `products_sku` (`sku`),
  UNIQUE KEY `products_slug` (`slug`),
  KEY `products_category_id` (`category_id`),
  KEY `products_brand_id` (`brand_id`),
  KEY `products_status` (`status`),
  KEY `products_retail_price` (`retail_price`),
  KEY `products_dealer_price` (`dealer_price`),
  CONSTRAINT `products_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `products_ibfk_2` FOREIGN KEY (`brand_id`) REFERENCES `brands` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=54 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES (1,1,1,'WP-KT-GRND-8L','Kent Grand Plus RO + UV + UF + TDS Control 9L','kent-grand-plus-ro-uv-uf-tds-control-9l','Wall-mountable RO water purifier with multi-stage purification and in-tank UV disinfection. Keeps essential minerals intact using patented Mineral RO technology.',17499.00,13200.00,45,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 12:09:36'),(2,1,2,'WP-AG-RITZ-RO','Aquaguard Ritz RO+UV+Taste Adjuster (Active Copper)','aquaguard-ritz-ro-uv-taste-adjuster-active-copper','Features patented Active Copper with Zinc Booster technology. Infuses essential micronutrients while removing bacteria, viruses, and toxic chemical pollutants.',15999.00,12100.00,38,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1584634731339-252c581abfc5?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 12:09:36'),(3,1,3,'WP-PI-COP-8L','Pureit Copper+ Mineral RO + UV + MF 8L','pureit-copper-mineral-ro-uv-mf-8l','Infuses 99.8% pure copper into purified water in real-time. Dual dispensing option allows choice between regular mineral RO water and Copper-charged water.',19999.00,15400.00,25,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 12:09:36'),(4,1,5,'WP-AOS-Z9-HOT','AO Smith Z9 Green RO Instant Hot Water Purifier','ao-smith-z9-green-ro-instant-hot-water-purifier','Advanced 8-stage RO purifier equipped with instant temperature presets (45°C warm for baby food and 80°C hot for tea/coffee). Zero water wastage recovery design.',26999.00,21500.00,18,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 12:09:36'),(5,1,4,'WP-HV-MAX-RO','Havells Max Alkaline RO + UV Water Purifier','havells-max-alkaline-ro-uv-water-purifier','Maintains optimal pH levels between 8.0 and 8.5 with an integrated bio-mineralizer cartridge. Features a soft-touch electronic dispensing tap.',14499.00,11000.00,30,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 12:09:36'),(6,1,6,'WP-LP-GLO-7L','Livpure Glo Pro RO + UV + Mineralizer 7L','livpure-glo-pro-ro-uv-mineralizer-7l','Compact space-saving wall mounted purifier. Six stage purification with antioxidant mineral enhancer cartridge for crystal clear drinking water.',11499.00,8800.00,50,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 12:09:36'),(7,1,7,'WP-BS-EXCE-8L','Blue Star Excella RO + UV + UF 8L Purifier','blue-star-excella-ro-uv-uf-8l-purifier','Triple layer protection designed for high TDS municipal and borewell water. Double layer food-grade ABS storage tank with child lock feature.',13999.00,10500.00,28,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 12:09:36'),(8,1,2,'WP-AG-UNDER-SINK','Aquaguard UTC Under-the-Counter RO+UV Water Purifier','aquaguard-utc-under-the-counter-ro-uv-water-purifier','Under-the-sink concealed RO unit with a dedicated stainless steel swan-neck faucet. Keeps kitchen counters clutter-free while providing 8 Litres of hydrostatic pressurized water.',22499.00,17200.00,15,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1584634731339-252c581abfc5?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 12:09:36'),(9,1,1,'WP-KT-PERL-TDS','Kent Pearl Wall & Table Top RO + UV + UF 8L','kent-pearl-wall-table-top-ro-uv-uf-8l','Versatile design suitable for both wall mounting and countertop placement. Features a detachable transparent storage tank for easy periodic manual cleaning.',18499.00,14100.00,22,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 12:09:36'),(10,1,3,'WP-PI-ECO-10L','Pureit Eco Water Saver Mineral RO+UV+MF 10L','pureit-eco-water-saver-mineral-ro-uv-mf-10l','Eco-conscious RO purifier with 60% high water recovery technology, saving thousands of litres of water every year compared to ordinary ROs.',16999.00,12900.00,32,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 12:09:36'),(11,1,9,'WP-COM-50LPH','Commercial 50 LPH RO Purification Plant (Offices & Cafes)','commercial-50-lph-ro-purification-plant-offices-cafes','Heavy duty commercial 50 Litres Per Hour double pump RO system with dual membranes and pressure gauges. Ideal for clinics, restaurants, and educational facilities.',28999.00,22000.00,12,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 12:09:36'),(12,1,4,'WP-HV-DIGI-RO','Havells Digitouch Alkaline & Mineral RO Purifier','havells-digitouch-alkaline-mineral-ro-purifier','Modern digital touch panel with smart filter life indicator, self-diagnostic display, and customized glass-filling presets.',21999.00,16800.00,20,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 12:09:36'),(13,2,7,'WD-BS-BTHF-FLOOR','Blue Star BWD3FMCGA Floor Standing Dispenser with Refrigerator','blue-star-bwd3fmcga-floor-standing-dispenser-with-refrigerator','Heavy duty 3-tap floor standing dispenser (Hot, Cold, Normal) with a built-in 14 Litre mini cooling cabinet at the bottom.',14299.00,11200.00,24,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 12:09:36'),(14,2,7,'WD-BS-TABLE-TOP','Blue Star Table Top Hot & Cold Compact Dispenser','blue-star-table-top-hot-cold-compact-dispenser','Compact countertop water dispenser suited for conference rooms and kitchen counter installations with durable push faucets.',9499.00,7600.00,35,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 12:09:36'),(15,2,1,'WD-KT-BOTTOM-LOAD','Kent Bottom Loading Heavy Duty Water Dispenser','kent-bottom-loading-heavy-duty-water-dispenser','Ergonomic bottom bottle loading eliminates heavy bottle lifting. Hidden bottle design with child-safe hot water safety lock.',16499.00,13000.00,19,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 12:09:36'),(16,2,4,'WD-HV-CORNER-3T','Havells Aquila Commercial Water Dispenser 3 Tap','havells-aquila-commercial-water-dispenser-3-tap','Robust silent cooling compressor dispenser with anti-corrosive stainless steel water reservoir and hygienic drip tray.',12999.00,10100.00,26,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 12:09:36'),(17,2,9,'WD-RO-INLINE-DISP','Direct Inline RO Connected Water Dispenser (POU)','direct-inline-ro-connected-water-dispenser-pou','Point-of-Use water dispenser connecting directly to water supply pipeline with integrated 4-stage filtration. No bottle replacement needed.',18999.00,14800.00,14,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 12:09:36'),(18,3,9,'PMP-BN-75GPD','Aqua Pro 75 GPD Domestic RO Booster Pump 24V DC','aqua-pro-75-gpd-domestic-ro-booster-pump-24v-dc','High efficiency 24V DC booster pump providing 125 PSI operating pressure. Features pure copper windings with vibration dampening rubber mounts.',1699.00,1100.00,120,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 12:09:36'),(19,3,9,'PMP-BN-100GPD','Grand Forest 100 GPD Heavy Pressure RO Booster Pump','grand-forest-100-gpd-heavy-pressure-ro-booster-pump','Engineered for high-TDS domestic water sources (up to 2500 ppm). Delivers consistent 135 PSI pressure for maximum membrane throughput.',1999.00,1280.00,95,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 12:09:36'),(20,3,9,'PMP-COMM-150GPD','Commercial 150 GPD RO Booster Pump 36V DC','commercial-150-gpd-ro-booster-pump-36v-dc','Commercial grade diaphragm pump for 25 LPH to 50 LPH RO installations. High suction lift and continuous operation thermal protection.',2899.00,1950.00,60,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 12:09:36'),(21,3,9,'PMP-COMM-300GPD','Industrial 300 GPD High Output RO Booster Pump 48V','industrial-300-gpd-high-output-ro-booster-pump-48v','Designed for commercial water ATMs, restaurants, and mini industrial water treatment setups requiring constant high throughput.',4499.00,3100.00,40,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 12:09:36'),(22,3,9,'PMP-HEAD-ASSY','Booster Pump Replacement Diaphragm Head Assembly','booster-pump-replacement-diaphragm-head-assembly','Modular replacement pump head kit including valves, seals, and diaphragm compatible with all standard 75 and 100 GPD booster pumps.',549.00,340.00,150,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 12:09:36'),(23,4,8,'MEM-FLM-BW60-75','Original Dow Filmtec 75 GPD TFC RO Membrane','original-dow-filmtec-75-gpd-tfc-ro-membrane','Gold standard residential reverse osmosis membrane. Delivers up to 98% stabilized salt rejection with NSF 58 certification.',2199.00,1550.00,108,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1584634731339-252c581abfc5?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 14:56:41'),(24,4,8,'MEM-FLM-TW30-100','Filmtec 100 GPD High Flow Reverse Osmosis Membrane','filmtec-100-gpd-high-flow-reverse-osmosis-membrane','High recovery 100 GPD membrane suited for rapid tank refilling in modern domestic RO purifiers and small commercial setups.',2699.00,1890.00,85,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1584634731339-252c581abfc5?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 12:09:36'),(25,4,9,'MEM-VON-ULP-75','Vontron ULP 75 GPD Ultra Low Pressure RO Membrane','vontron-ulp-75-gpd-ultra-low-pressure-ro-membrane','Operates efficiently even under lower line pressures (50-60 PSI) while maintaining over 97% mineral and chemical rejection.',1499.00,990.00,130,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1584634731339-252c581abfc5?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 12:09:36'),(26,4,9,'MEM-CSM-80GPD','CSM Toray 80 GPD Dry RO Membrane Cartridge','csm-toray-80-gpd-dry-ro-membrane-cartridge','Dry packed membrane with extended shelf life. High anti-fouling layer prevents bio-clogging in hard borewell water areas.',1799.00,1180.00,75,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1584634731339-252c581abfc5?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 12:09:36'),(27,4,9,'MEM-COMM-300GPD','Commercial 300 GPD Heavy Rejection RO Membrane (3012)','commercial-300-gpd-heavy-rejection-ro-membrane-3012','3012 size membrane cartridge for 50 LPH commercial RO systems. Designed for heavy daily usage with high TDS groundwater.',3899.00,2750.00,35,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1584634731339-252c581abfc5?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 12:09:36'),(28,4,9,'MEM-HSG-FOOD-GRADE','Heavy Duty Food-Grade RO Membrane Housing with Connectors','heavy-duty-food-grade-ro-membrane-housing-with-connectors','Thick-walled leak-proof injection molded membrane housing tested up to 250 PSI burst pressure. Complete with standard fittings.',499.00,290.00,180,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1584634731339-252c581abfc5?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 12:09:36'),(29,5,9,'SED-SPUN-10IN-5M','10 Inch Spun Polypropylene Sediment Filter Candle (Pack of 3)','10-inch-spun-polypropylene-sediment-filter-candle-pack-of-3','100% pure food-grade polypropylene microfiber cartridge removing silt, sand, rust, and dirt particles larger than 5 microns.',299.00,150.00,250,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 12:09:36'),(30,5,9,'SED-WOUND-10IN','String Wound 10-Inch High Dirt-Holding Filter Cartridge','string-wound-10-inch-high-dirt-holding-filter-cartridge','Precision wound polypropylene thread filter with superior depth filtration and minimal pressure drop. Excellent for sandy borewell water.',199.00,110.00,180,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 12:09:36'),(31,5,2,'SED-AG-INLINE-CLAR','Aquaguard Genuine Clarity Inline Sediment Filter Cartridge','aquaguard-genuine-clarity-inline-sediment-filter-cartridge','Original inline sediment cartridge fitted with quick-connect push fit ports. Traps microscopic physical impurities inside purifier cabinet.',499.00,320.00,90,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 12:09:36'),(32,5,1,'SED-KT-INLINE-SED','Kent Original Inline Sediment Cartridge Replacement','kent-original-inline-sediment-cartridge-replacement','Factory sealed high density sediment filter designed specifically for Kent Grand, Prime, and Pearl models.',549.00,360.00,85,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 12:09:36'),(33,5,9,'SED-JUMBO-20IN','20 Inch Commercial Jumbo Big Blue Sediment Filter Cartridge','20-inch-commercial-jumbo-big-blue-sediment-filter-cartridge','Large diameter (4.5 inch) 20-inch sediment cartridge for whole-house water filtration systems and commercial RO pre-treatment.',999.00,640.00,50,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:36','2026-11-30 12:09:36'),(34,5,9,'SED-BOWL-HOUSING','Transparent 10-Inch Pre-Filter Housing Bowl with Spanner','transparent-10-inch-pre-filter-housing-bowl-with-spanner','Clear reinforced polycarbonate pre-filter bowl allows visual inspection of accumulated sediment. Includes brass threaded ports and wall mounting bracket.',599.00,340.00,140,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:37','2026-11-30 12:09:37'),(35,6,9,'CRB-BLK-10IN-CTO','10 Inch Premium Activated Carbon Block (CTO) Filter','10-inch-premium-activated-carbon-block-cto-filter','High iodine value (1100 mg/g) coconut shell carbon block. Adsorbs chlorine, volatile organic compounds (VOCs), pesticides, and bad taste.',399.00,220.00,210,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:37','2026-11-30 12:09:37'),(36,6,9,'CRB-GAC-10IN','Granular Activated Carbon (GAC) 10-Inch Cartridge','granular-activated-carbon-gac-10-inch-cartridge','Loose granular carbon filter for superior chlorine reduction before the water reaches delicate reverse osmosis membranes.',349.00,190.00,160,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:37','2026-11-30 12:09:37'),(37,6,2,'CRB-AG-INLINE-CHEM','Aquaguard Chemi-Block Activated Inline Carbon Cartridge','aquaguard-chemi-block-activated-inline-carbon-cartridge','Original Eureka Forbes bacteriostatic activated carbon block with silver impregnation to prevent bacterial colonization inside filter.',599.00,390.00,80,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:37','2026-11-30 12:09:37'),(38,6,1,'CRB-KT-POST-CARB','Kent Post-Carbon Taste Enhancer Polishing Filter','kent-post-carbon-taste-enhancer-polishing-filter','Final polishing carbon stage installed after the RO membrane. Restores natural sweet taste and eliminates residual odors.',499.00,310.00,95,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:37','2026-11-30 12:09:37'),(39,6,9,'CRB-ALK-MIN-INL','Alkaline Bio-Mineral Bio-Ceramic Inline Cartridge','alkaline-bio-mineral-bio-ceramic-inline-cartridge','Enriches purified water with Calcium, Magnesium, Potassium, and Sodium minerals while raising pH to a healthy alkaline range (7.5 to 8.5).',699.00,420.00,110,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:37','2026-11-30 12:09:37'),(40,6,9,'CRB-COP-ZINC-INL','Active Copper + Zinc Infusion Inline Filter Tube','active-copper-zinc-infusion-inline-filter-tube','Infuses therapeutic ions of copper and zinc into purified water as recommended by traditional Ayurvedic wellness practices.',749.00,460.00,70,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:37','2026-11-30 12:09:37'),(41,7,9,'UV-PHL-11W-4PIN','Philips TUV 11W 4-Pin Single-Ended UV Lamp Tube','philips-tuv-11w-4-pin-single-ended-uv-lamp-tube','Authentic Philips 253.7nm germicidal UV tube. Deactivates bacteria, viruses, and microbial pathogens in under-sink and wall-mounted purifiers.',549.00,340.00,130,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1517420704952-d9f39e95b43e?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:37','2026-11-30 12:09:37'),(42,7,9,'UV-OS-16W-COMM','Osram Puritec 16W Commercial High Intensity UV Lamp','osram-puritec-16w-commercial-high-intensity-uv-lamp','Commercial grade 16W UV-C disinfection lamp designed for 25 to 50 LPH commercial water purification systems.',899.00,580.00,65,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1517420704952-d9f39e95b43e?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:37','2026-11-30 12:09:37'),(43,7,9,'UV-CHAM-SS304','Stainless Steel SS304 UV Barrel Chamber with Connectors','stainless-steel-ss304-uv-barrel-chamber-with-connectors','Electropolished 304 stainless steel disinfection chamber designed to house standard 11W UV lamps with high reflection efficiency.',699.00,410.00,90,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1517420704952-d9f39e95b43e?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:37','2026-11-30 12:09:37'),(44,7,9,'UV-QUARTZ-SLEEVE','High Transmittance Pure Quartz Glass Sleeve Jacket','high-transmittance-pure-quartz-glass-sleeve-jacket','High purity fused quartz sleeve providing over 92% UV-C transmission. Thermal shock resistant with silicone O-ring seals.',299.00,160.00,140,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1517420704952-d9f39e95b43e?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:37','2026-11-30 12:09:37'),(45,7,9,'UV-CHOKE-BALLAST','Electronic UV Lamp Ballast Choke with LED Indicator 11W','electronic-uv-lamp-ballast-choke-with-led-indicator-11w','High frequency electronic ballast with lamp-failure alarm indicator to protect and power 8W and 11W UV lamps.',349.00,200.00,106,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1517420704952-d9f39e95b43e?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:37','2026-11-30 15:33:58'),(46,8,9,'SPR-SMPS-24V-25A','Pure Copper 24V 2.5A SMPS Power Supply Adapter for RO','pure-copper-24v-2-5a-smps-power-supply-adapter-for-ro','Stabilized switched-mode power supply designed to withstand high voltage fluctuations (150V to 300V) common in Indian homes.',699.00,420.00,150,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:37','2026-11-30 12:09:37'),(47,8,9,'SPR-SV-24V-AUTO','24V DC Brass / ABS Solenoid Valve (Auto Shut-Off)','24v-dc-brass-abs-solenoid-valve-auto-shut-off','Electromagnetic shut-off valve that prevents water leakage and continuous drain flow when the storage tank is full.',349.00,190.00,198,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:37','2026-11-30 15:21:24'),(48,8,9,'SPR-TDS-DIGI-MTR','Digital LCD Water Quality TDS Meter with Temperature Sensor','digital-lcd-water-quality-tds-meter-with-temperature-sensor','Precision handheld Total Dissolved Solids tester (0 - 9990 ppm) with digital temperature compensation and hold function.',499.00,260.00,175,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:37','2026-11-30 12:09:37'),(49,8,9,'SPR-TANK-8L-HYDRO','8-Litre Hydrostatic Pressurized Storage Pressure Tank','8-litre-hydrostatic-pressurized-storage-pressure-tank','Food grade virgin polypropylene interior lining with butyl diaphragm. Delivers instant water pressure for under-sink purifiers.',1899.00,1250.00,40,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:37','2026-11-30 12:09:37'),(50,8,9,'SPR-FITTINGS-KIT-20','Assorted 20-Piece RO Quick Push-Fit Connector Kit','assorted-20-piece-ro-quick-push-fit-connector-kit','Comprehensive kit including elbows, union connectors, tee joints, bulkhead fittings, and non-return check valves.',399.00,210.00,155,'PHYSICAL','ACTIVE','https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',NULL,'2026-11-30 12:09:37','2026-11-30 14:56:41'),(51,8,9,'SPR-TUBE-ROLL-10M','10-Metre Food Grade 1/4 Inch White RO Water Pipe Roll','10-metre-food-grade-1-4-inch-white-ro-water-pipe-roll','Non-toxic, high pressure virgin polyethylene tubing certified for drinking water applications without plastic taste leaching.',249.00,120.00,215,'PHYSICAL','ACTIVE','https://res.cloudinary.com/secxngqt/image/upload/v1796057385/water_purifier/products/siizrb4hfruylggnsks5.jpg','water_purifier/products/siizrb4hfruylggnsks5','2026-11-30 12:09:37','2026-11-30 16:49:45'),(52,8,9,'SPR-AUTO-FLUSH-SV','Automatic 18-Second RO Membrane Auto-Flush Flow Restrictor Valve','automatic-18-second-ro-membrane-auto-flush-flow-restrictor-valve','Automatically flushes the membrane surface with high-speed water for 18 seconds every time the purifier starts, extending membrane life by 2x.',499.00,290.00,84,'PHYSICAL','ACTIVE','https://res.cloudinary.com/secxngqt/image/upload/v1796056995/water_purifier/products/rjrejwf1bxzagpqi55an.jpg','water_purifier/products/rjrejwf1bxzagpqi55an','2026-11-30 12:09:37','2026-11-30 19:08:41'),(53,8,2,'10','10-Metre Food Grade 1/4 Inch White RO Water Pipe Roll','10-metre-food-grade-1-4-inch-white-ro-water-pipe-roll-9svm','',500.00,200.00,61,'PHYSICAL','ACTIVE','https://res.cloudinary.com/secxngqt/image/upload/v1796053688/water_purifier/products/aryokmtm8kmotkmjw0zs.jpg','water_purifier/products/aryokmtm8kmotkmjw0zs','2026-11-30 15:48:08','2026-11-30 19:28:40');
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `service_assignments`
--

DROP TABLE IF EXISTS `service_assignments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `service_assignments` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `booking_id` bigint(20) unsigned NOT NULL,
  `technician_name` varchar(150) NOT NULL,
  `technician_phone` varchar(20) NOT NULL,
  `assigned_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `booking_id` (`booking_id`),
  UNIQUE KEY `service_assignments_booking_id` (`booking_id`),
  CONSTRAINT `service_assignments_ibfk_1` FOREIGN KEY (`booking_id`) REFERENCES `service_bookings` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `service_assignments`
--

LOCK TABLES `service_assignments` WRITE;
/*!40000 ALTER TABLE `service_assignments` DISABLE KEYS */;
/*!40000 ALTER TABLE `service_assignments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `service_bookings`
--

DROP TABLE IF EXISTS `service_bookings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `service_bookings` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `service_type_id` bigint(20) unsigned NOT NULL,
  `address_id` bigint(20) unsigned NOT NULL,
  `preferred_date` date NOT NULL,
  `preferred_time` varchar(50) NOT NULL,
  `description` text DEFAULT NULL,
  `status` enum('REQUESTED','APPROVED','ASSIGNED','IN_PROGRESS','COMPLETED','CANCELLED') NOT NULL DEFAULT 'REQUESTED',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `address_id` (`address_id`),
  KEY `service_bookings_user_id` (`user_id`),
  KEY `service_bookings_service_type_id` (`service_type_id`),
  KEY `service_bookings_status` (`status`),
  KEY `service_bookings_preferred_date` (`preferred_date`),
  CONSTRAINT `service_bookings_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `service_bookings_ibfk_2` FOREIGN KEY (`service_type_id`) REFERENCES `service_types` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `service_bookings_ibfk_3` FOREIGN KEY (`address_id`) REFERENCES `addresses` (`id`) ON DELETE NO ACTION ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `service_bookings`
--

LOCK TABLES `service_bookings` WRITE;
/*!40000 ALTER TABLE `service_bookings` DISABLE KEYS */;
/*!40000 ALTER TABLE `service_bookings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `service_status_history`
--

DROP TABLE IF EXISTS `service_status_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `service_status_history` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `booking_id` bigint(20) unsigned NOT NULL,
  `old_status` varchar(50) DEFAULT NULL,
  `new_status` varchar(50) NOT NULL,
  `changed_by` bigint(20) unsigned DEFAULT NULL,
  `remarks` text DEFAULT NULL,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `service_status_history_booking_id` (`booking_id`),
  KEY `service_status_history_changed_by` (`changed_by`),
  CONSTRAINT `service_status_history_ibfk_1` FOREIGN KEY (`booking_id`) REFERENCES `service_bookings` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `service_status_history_ibfk_2` FOREIGN KEY (`changed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `service_status_history`
--

LOCK TABLES `service_status_history` WRITE;
/*!40000 ALTER TABLE `service_status_history` DISABLE KEYS */;
/*!40000 ALTER TABLE `service_status_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `service_types`
--

DROP TABLE IF EXISTS `service_types`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `service_types` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  `description` text DEFAULT NULL,
  `base_price` decimal(10,2) NOT NULL DEFAULT 0.00,
  `status` enum('ACTIVE','INACTIVE') NOT NULL DEFAULT 'ACTIVE',
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `service_types_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `service_types`
--

LOCK TABLES `service_types` WRITE;
/*!40000 ALTER TABLE `service_types` DISABLE KEYS */;
INSERT INTO `service_types` VALUES (1,'Installation & Setup','Professional wall-mounting, inlet plumbing, waste water connection, and initial TDS calibration.',499.00,'ACTIVE','2026-11-30 12:52:05'),(2,'General Maintenance & Sanitization','Thorough system cleaning, pipe flushing, tank disinfection, and multi-point water quality test.',399.00,'ACTIVE','2026-11-30 12:52:05'),(3,'RO Filter & Membrane Replacement','Replacement of pre-filter candles, carbon blocks, and high-rejection RO membrane.',699.00,'ACTIVE','2026-11-30 12:52:05'),(4,'Water Purifier Diagnostics & Repair','Troubleshooting low flow rate, strange taste, leaking connectors, pump vibration, or SMPS electrical faults.',349.00,'ACTIVE','2026-11-30 12:52:05'),(5,'Annual Maintenance Service (AMC)','Comprehensive 1-year coverage: 3 scheduled periodic service visits + 2 emergency breakdown visits.',1999.00,'ACTIVE','2026-11-30 12:52:05');
/*!40000 ALTER TABLE `service_types` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `users` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `firebase_uid` varchar(128) NOT NULL,
  `name` varchar(150) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `role` enum('CUSTOMER','DEALER','ADMIN') NOT NULL DEFAULT 'CUSTOMER',
  `status` enum('ACTIVE','INACTIVE','SUSPENDED') NOT NULL DEFAULT 'ACTIVE',
  `profile_image_url` varchar(512) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `firebase_uid` (`firebase_uid`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `users_firebase_uid` (`firebase_uid`),
  UNIQUE KEY `users_email` (`email`),
  KEY `users_role` (`role`),
  KEY `users_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'admin-master-uid','Master Administrator','admin@waterpurifier.com','+919876543210','ADMIN','ACTIVE',NULL,'2026-11-30 12:09:35','2026-11-30 21:35:28'),(5,'usr_drivethiru14_gmail_com','dealer@thiru','drivethiru14@gmail.com',NULL,'DEALER','ACTIVE',NULL,'2026-11-30 15:33:07','2026-11-30 17:23:20'),(6,'usr_phone_919515359963_aquapure_local','+91 9515359963','thirudeepakdharavath@gmail.com','+91 9515359963','CUSTOMER','ACTIVE',NULL,'2026-11-30 17:33:18','2026-11-30 17:33:54'),(7,'usr_dealer_waterpurifier_local','dealer','dealer@waterpurifier.local',NULL,'DEALER','ACTIVE',NULL,'2026-11-30 17:36:35','2026-11-30 17:36:35');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `wishlists`
--

DROP TABLE IF EXISTS `wishlists`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `wishlists` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `product_id` bigint(20) unsigned NOT NULL,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `wishlists_user_id_product_id` (`user_id`,`product_id`),
  KEY `wishlists_user_id` (`user_id`),
  KEY `wishlists_product_id` (`product_id`),
  CONSTRAINT `wishlists_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `wishlists_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE NO ACTION ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `wishlists`
--

LOCK TABLES `wishlists` WRITE;
/*!40000 ALTER TABLE `wishlists` DISABLE KEYS */;
/*!40000 ALTER TABLE `wishlists` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'water_purifier'
--

--
-- Dumping routines for database 'water_purifier'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-01  3:58:19
