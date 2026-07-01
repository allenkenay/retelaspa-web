-- MySQL dump 10.13  Distrib 8.4.8, for Win64 (x86_64)
--
-- Host: localhost    Database: retela_db
-- ------------------------------------------------------
-- Server version	8.4.8
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO,ANSI' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table "_prisma_migrations"
--

DROP TABLE IF EXISTS "_prisma_migrations";
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE "_prisma_migrations" (
  "id" varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  "checksum" varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  "finished_at" datetime(3) DEFAULT NULL,
  "migration_name" varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  "logs" text COLLATE utf8mb4_unicode_ci,
  "rolled_back_at" datetime(3) DEFAULT NULL,
  "started_at" datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  "applied_steps_count" int unsigned NOT NULL DEFAULT '0',
  PRIMARY KEY ("id")
);
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table "_prisma_migrations"
--

LOCK TABLES "_prisma_migrations" WRITE;
/*!40000 ALTER TABLE "_prisma_migrations" DISABLE KEYS */;
INSERT INTO "_prisma_migrations" VALUES ('fa8a12c1-784c-4d91-bbc6-9f86b5d76183','01065cea5376d79f8d400b22400fb27067da175984ef53c606798b15d94b5c6c','2026-05-14 16:39:47.451','20260514163947_add_giftcards_mvp',NULL,NULL,'2026-05-14 16:39:47.113',1);
/*!40000 ALTER TABLE "_prisma_migrations" ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table "comments"
--

DROP TABLE IF EXISTS "comments";
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE "comments" (
  "id" int NOT NULL AUTO_INCREMENT,
  "body" text COLLATE utf8mb4_unicode_ci NOT NULL,
  "rating" int NOT NULL DEFAULT '5',
  "email" varchar(180) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  "phone" varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  "approved" tinyint(1) NOT NULL DEFAULT '0',
  "rejected" tinyint(1) NOT NULL DEFAULT '0',
  "created_at" datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  "updated_at" datetime(3) NOT NULL,
  "authorId" int DEFAULT NULL,
  PRIMARY KEY ("id"),
  KEY "comments_authorId_fkey" ("authorId"),
  CONSTRAINT "comments_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "users" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table "comments"
--

LOCK TABLES "comments" WRITE;
/*!40000 ALTER TABLE "comments" DISABLE KEYS */;
/*!40000 ALTER TABLE "comments" ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table "gift_card_transactions"
--

DROP TABLE IF EXISTS "gift_card_transactions";
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE "gift_card_transactions" (
  "id" int NOT NULL AUTO_INCREMENT,
  "type" enum('ISSUE','REDEEM','ADJUST','CANCEL') COLLATE utf8mb4_unicode_ci NOT NULL,
  "amount" decimal(10,2) NOT NULL,
  "note" varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  "order_ref" varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  "created_at" datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  "gift_card_id" int NOT NULL,
  "created_by_id" int DEFAULT NULL,
  PRIMARY KEY ("id"),
  KEY "gift_card_transactions_gift_card_id_fkey" ("gift_card_id"),
  KEY "gift_card_transactions_created_by_id_fkey" ("created_by_id"),
  CONSTRAINT "gift_card_transactions_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "gift_card_transactions_gift_card_id_fkey" FOREIGN KEY ("gift_card_id") REFERENCES "gift_cards" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table "gift_card_transactions"
--

LOCK TABLES "gift_card_transactions" WRITE;
/*!40000 ALTER TABLE "gift_card_transactions" DISABLE KEYS */;
INSERT INTO "gift_card_transactions" VALUES (1,'ISSUE',30000.00,'Emisión inicial',NULL,'2026-05-14 16:43:30.138',2,1),(2,'REDEEM',10000.00,'polera polo',NULL,'2026-05-14 16:48:17.608',2,1),(3,'REDEEM',5000.00,'calza',NULL,'2026-05-14 16:48:43.420',2,1),(4,'REDEEM',15000.00,'abrigo',NULL,'2026-05-14 16:51:23.570',2,1);
/*!40000 ALTER TABLE "gift_card_transactions" ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table "gift_cards"
--

DROP TABLE IF EXISTS "gift_cards";
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE "gift_cards" (
  "id" int NOT NULL AUTO_INCREMENT,
  "code" varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  "initialAmount" decimal(10,2) NOT NULL,
  "balance" decimal(10,2) NOT NULL,
  "currency" varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'CLP',
  "status" enum('ACTIVE','USED','EXPIRED','CANCELLED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  "recipientName" varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  "recipientEmail" varchar(180) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  "message" text COLLATE utf8mb4_unicode_ci,
  "expires_at" datetime(3) DEFAULT NULL,
  "created_at" datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  "updated_at" datetime(3) NOT NULL,
  "created_by_id" int DEFAULT NULL,
  PRIMARY KEY ("id"),
  UNIQUE KEY "gift_cards_code_key" ("code"),
  KEY "gift_cards_created_by_id_fkey" ("created_by_id"),
  CONSTRAINT "gift_cards_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table "gift_cards"
--

LOCK TABLES "gift_cards" WRITE;
/*!40000 ALTER TABLE "gift_cards" DISABLE KEYS */;
INSERT INTO "gift_cards" VALUES (2,'RET-QJX-UPU-JDX',30000.00,0.00,'CLP','USED','Frederic Arias','fredericariasg@gmail.com','ocupela','2026-05-15 00:00:00.000','2026-05-14 16:43:30.138','2026-05-14 16:51:23.570',1);
/*!40000 ALTER TABLE "gift_cards" ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table "users"
--

DROP TABLE IF EXISTS "users";
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE "users" (
  "id" int NOT NULL AUTO_INCREMENT,
  "name" varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  "email" varchar(180) COLLATE utf8mb4_unicode_ci NOT NULL,
  "password" varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  "role" enum('ADMIN','CUSTOMER') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'CUSTOMER',
  "active" tinyint(1) NOT NULL DEFAULT '1',
  "created_at" datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  "updated_at" datetime(3) NOT NULL,
  PRIMARY KEY ("id"),
  UNIQUE KEY "users_email_key" ("email")
);
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table "users"
--

LOCK TABLES "users" WRITE;
/*!40000 ALTER TABLE "users" DISABLE KEYS */;
INSERT INTO "users" VALUES (1,'Barbara Farfal','barbara.farfal26@gmail.com','$2b$10$6IGHJf5dnmkuoQWYlOTHWet6af4.pMYZ3o2ngiG8UjRj9ogaPnmLK','ADMIN',1,'2026-05-14 16:42:51.855','2026-05-14 16:42:51.855');
/*!40000 ALTER TABLE "users" ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-05-14 13:20:24
