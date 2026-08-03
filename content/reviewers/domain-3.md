## Compute Services

AWS Compute services provide virtual servers, serverless execution environments, and container orchestrators to execute application workloads.

```
+-----------------------------------------------------------------------+
|                         AWS COMPUTE SERVICES                          |
|                                                                       |
|  +--------------------+  +--------------------+  +-----------------+  |
|  |  VIRTUAL SERVERS   |  |     SERVERLESS     |  |   CONTAINERS    |  |
|  |  Amazon EC2        |  |  AWS Lambda        |  |  Amazon ECS     |  |
|  |  Amazon Lightsail  |  |  (Event-driven code|  |  Amazon EKS     |  |
|  |  (Simple VPS)      |  |   no servers)      |  |  AWS Fargate    |  |
|  +--------------------+  +--------------------+  +-----------------+  |
+-----------------------------------------------------------------------+
```

### Amazon EC2 (Elastic Compute Cloud)

Virtual servers in the cloud where you control OS, CPU, RAM, and storage configuration.

- **EC2 Purchasing & Pricing Options**:
  - **On-Demand**: Pay by the second or hour with no long-term commitment. Highest hourly rate, but maximum flexibility. Best for short-term, irregular, or testing workloads.
  - **Reserved Instances (RI)**: Commit to 1-year or 3-year term for up to 72% discount compared to On-Demand. Best for predictable, steady-state applications.
  - **Savings Plans**: Flexible pricing model offering up to 72% discount in exchange for a commitment to a consistent amount of compute usage ($/hour) across EC2, Fargate, and Lambda.
  - **Spot Instances**: Bid on unused EC2 capacity for up to 90% discount. AWS can reclaim capacity with a 2-minute notification. Best for fault-tolerant, stateless batch processing.
  - **Dedicated Hosts**: Physical servers dedicated entirely to your usage. Enables compliance with strict licensing requirements (Bring Your Own License - BYOL).
  - **Dedicated Instances**: Hardware dedicated to a single customer at the host level, but not tied to a specific physical machine over time.

- **AWS Lambda**: Serverless execution platform that runs code in response to events (e.g. file uploaded to S3, API request) without provisioning or managing servers. Scales automatically and charges strictly per millisecond of compute execution time.
- **Amazon ECS (Elastic Container Service)**: Fully managed Docker container orchestration engine.
- **Amazon EKS (Elastic Kubernetes Service)**: Managed Kubernetes cluster engine to run open-source Kubernetes containers on AWS.
- **AWS Fargate**: Serverless compute engine for containers that works with both ECS and EKS, eliminating the need to manage underlying EC2 worker instances.
- **AWS Elastic Beanstalk**: Platform-as-a-Service (PaaS) solution where developers upload code (Java, Python, Node.js, PHP, Docker) and Beanstalk handles provisioning, load balancing, auto-scaling, and monitoring automatically.
- **Amazon Lightsail**: All-in-one low-cost Virtual Private Server (VPS) bundle (compute + storage + networking) designed for simple websites and small web applications.
- **AWS Batch**: Fully managed batch processing service that plans, schedules, and executes batch workloads across EC2 and Fargate.

> [!EXAM-TIP]
> EC2 Instance Types shorthand:
>
> - **C** = Compute-optimized (high CPU)
> - **R** = RAM/Memory-optimized (large databases)
> - **I** = Storage/IOPS-optimized (high disk speed)
> - **T/M** = General Purpose (balanced)

---

## Storage Services

AWS offers specialized storage tiers categorized into Object, Block, File, and Hybrid storage.

### Amazon S3 (Simple Storage Service)

High-durability (99.999999999% - 11 9s) object storage service for flat files (photos, videos, backups).

- **S3 Storage Classes**:
  - **S3 Standard**: Default class. High availability, low latency for frequently accessed data.
  - **S3 Intelligent-Tiering**: Automatically moves objects between access tiers based on usage patterns to minimize cost without performance penalty.
  - **S3 Standard-Infrequent Access (S3 Standard-IA)**: Lower storage cost for data accessed less frequently, but requires immediate access when requested.
  - **S3 One Zone-IA**: Lower cost option stored in a single AZ (less durable against disaster).
  - **S3 Glacier Instant Retrieval**: Lowest-cost archive storage with millisecond retrieval.
  - **S3 Glacier Flexible Archive**: Low-cost archival storage. Retrieval options from 1 minute to 12 hours.
  - **S3 Glacier Deep Archive**: Lowest-cost storage across all AWS. Retrieval time within 12 hours.
- **Amazon EBS (Elastic Block Store)**: High-performance block storage volumes attached to EC2 instances (acts like a virtual hard drive). Restricted to a single Availability Zone.
- **Amazon EFS (Elastic File System)**: Scalable Network File System (NFS) that can be mounted simultaneously by hundreds of EC2 instances across multiple AZs.
- **AWS FSx**: Fully managed high-performance third-party file systems:
  - **FSx for Windows File Server**: Native SMB file storage for Windows environments.
  - **FSx for Lustre**: Ultra-fast file system optimized for high-performance computing (HPC) and machine learning.
- **AWS Storage Gateway**: Hybrid storage appliance connecting on-premise data centers to AWS cloud storage (File Gateway, Volume Gateway, Tape Gateway).

---

## Database Services

AWS database options range from relational to key-value, document, graph, and in-memory caches.

- **Amazon RDS (Relational Database Service)**: Managed relational database engine supporting PostgreSQL, MySQL, MariaDB, Oracle, and SQL Server.
  - **Multi-AZ Deployment**: Synchronous replication to a secondary AZ for high availability and automatic failover.
  - **Read Replicas**: Asynchronous replication to handle heavy read traffic and boost performance.
- **Amazon Aurora**: AWS-engineered enterprise relational database compatible with MySQL and PostgreSQL. Provides 5x performance of standard MySQL and auto-scales up to 128TB, replicating 6 copies of data across 3 AZs.
- **Amazon DynamoDB**: Fully managed serverless NoSQL key-value and document database offering single-digit millisecond latency at any scale. Supports **Global Tables** for multi-region replication.
- **Amazon ElastiCache**: Managed in-memory caching engine (**Redis** or **Memcached**) designed to accelerate read-heavy database performance.
- **Amazon Redshift**: Enterprise cloud data warehouse service optimized for complex analytical queries and Business Intelligence (BI) on petabytes of data.
- **Amazon Neptune**: Fully managed graph database service built for applications with highly connected datasets (social feeds, recommendation engines, fraud graph networks).
- **Amazon Timestream**: Fast, scalable managed time-series database for IoT data and operational metrics.

---

## Networking and Content Delivery

Virtual Private Cloud (VPC) and global networking components securely route application traffic.

```
+-----------------------------------------------------------------------+
|                          VIRTUAL PRIVATE CLOUD (VPC)                   |
|                                                                       |
|  +-----------------------------------------------------------------+  |
|  | PUBLIC SUBNET                                                   |  |
|  | - Web Servers / ELB                                             |  |
|  | - Connected to Internet Gateway (IGW) for 2-way public traffic    |  |
|  +-----------------------------------------------------------------+  |
|                                                                       |
|  +-----------------------------------------------------------------+  |
|  | PRIVATE SUBNET                                                  |  |
|  | - App Servers / RDS Databases                                   |  |
|  | - Outbound internet via NAT Gateway ONLY                        |  |
|  +-----------------------------------------------------------------+  |
+-----------------------------------------------------------------------+
```

- **Amazon VPC (Virtual Private Cloud)**: Isolated virtual network in your AWS account. You define IP address ranges (CIDR blocks), subnets, route tables, and gateways.
  - **Public Subnet**: Subnet connected directly to an **Internet Gateway (IGW)**; resources have public IPs accessible from the internet.
  - **Private Subnet**: Subnet with no direct route from the internet; uses a **NAT Gateway** in a public subnet to allow outbound-only internet access for updates.
  - **VPC Peering**: Direct networking connection between two VPCs using private IP addresses.
  - **AWS Transit Gateway**: Central hub connecting hundreds of VPCs and on-premises networks together.
- **Elastic Load Balancing (ELB)**: Automatically distributes incoming application traffic across multiple target instances (EC2, ECS, Lambda) across Availability Zones.
  - **Application Load Balancer (ALB)**: Operates at Layer 7 (HTTP/HTTPS routing, microservices, path-based routing).
  - **Network Load Balancer (NLB)**: Operates at Layer 4 (TCP/UDP, ultra-high performance, static IP support).
  - **Gateway Load Balancer (GLB)**: Operates at Layer 3 (deploy, manage and scale third-party virtual appliances such as firewalls, intrusion detection systems, and deep packet inspection systems.)
- **Amazon Route 53**: Highly available cloud Domain Name System (DNS) service. Supports routing policies: Simple, Weighted, Latency, Failover, Geolocation, and Geoproximity.
- **Amazon CloudFront**: Global Content Delivery Network (CDN) that caches content at Edge Locations worldwide for fast video streaming, web assets, and dynamic API delivery.
- **AWS Direct Connect**: Dedicated physical fiber connection from an on-premise data center directly to AWS, bypassing the public internet for consistent throughput and low latency.

---

## Analytics and Big Data Services

Services designed to extract insights, query data lakes, and process real-time data streams.

- **Amazon Athena**: Interactive serverless query service that allows you to analyze data directly in **Amazon S3** using standard ANSI SQL queries (pay per query scanned).
- **AWS Glue**: Fully managed serverless Data Integration / Extract, Transform, and Load (ETL) service and Data Catalog for data preparation.
- **Amazon Kinesis**: Suite of services for processing real-time streaming data at scale:
  - **Kinesis Data Streams**: Ingests massive data streams for real-time processing applications.
  - **Kinesis Data Firehose**: Automatically loads real-time data directly into S3, Redshift, or OpenSearch.
- **Amazon EMR (Elastic MapReduce)**: Cloud big data platform for processing huge datasets using open-source tools like Apache Spark, Hadoop, and Hive.
- **Amazon QuickSight**: Cloud-native Business Intelligence (BI) service that generates interactive data dashboards and visualizations powered by Machine Learning.
- **AWS Data Exchange**: Marketplace to find, subscribe to, and consume third-party data products in the cloud.

---

## Migration and Data Transfer Services

Services designed to streamline migrating databases, servers, and massive datasets into AWS.

- **AWS Database Migration Service (DMS)**: Helps migrate databases to AWS quickly and securely with minimal application downtime. Supports homogeneous (MySQL to MySQL) and heterogeneous (Oracle to Aurora) migrations.
- **AWS Application Migration Service (MGN)**: Primary migration service for lift-and-shift server migration to AWS without changing source applications.
- **AWS DataSync**: Automated data transfer service that simplifies moving data between on-premises storage and S3, EFS, or FSx.
- **AWS Data Transfer Terminal**: A secure, physical facility provided by AWS where customers can bring their own physical storage devices (SSDs, hard drives) and plug them directly into a 100G+ high-speed optical fiber network to upload data directly to the AWS Cloud. This reduces upload times from days/weeks to minutes and is the new recommended solution for physical data migration.
- **AWS Snow Family**: Physical storage devices used to transfer petabytes/exabytes of data into AWS when network bandwidth is limited, unavailable, or when running edge compute workloads in austere environments.
  - **AWS Snowball Edge**: Rugged, secure briefcase-sized device (80+ TB capacity) available in *Storage Optimized* or *Compute Optimized* configurations. *(Note: As of Nov 2025, restricted to existing AWS customers only, but remains highly testable on the CCP exam for scenarios involving "offline migration" or "no internet connection").*
  - **Legacy Devices (Exam Distractors)**: Be aware of *AWS Snowcone* (small 4.5lb device) and *AWS Snowmobile* (a 45-foot shipping container truck), which have been discontinued but may appear as incorrect distractor options on the exam.
- **AWS Migration Hub**: Single central dashboard to track migration progress across multiple AWS tools.

---

## Machine Learning and Artificial Intelligence (AI)

AWS provides pre-trained AI services as well as full ML model building tools.

- **Amazon Bedrock**: Serverless service to build generative AI applications using Foundation Models (LLMs) from leading AI startups and Amazon via an API.
- **Amazon SageMaker**: Managed platform for data scientists and developers to build, train, tune, and deploy custom Machine Learning models quickly.
- **Amazon Rekognition**: Computer vision service for automated image and video analysis (object identification, facial recognition, text in images).
- **Amazon Polly**: Text-to-speech service that turns written text into lifelike spoken audio.
- **Amazon Transcribe**: Automatic speech recognition (ASR) service that converts spoken audio into text.
- **Amazon Comprehend**: Natural Language Processing (NLP) service that uncovers insights, sentiment, and relationships in unformatted text.
- **Amazon Lex**: Conversational AI engine for building voice and text chatbots (powers Amazon Alexa).
- **Amazon Textract**: Automatically extracts printed text, handwriting, and structured data from scanned documents.

---

## Developer Tools and Application Integration

Services used to decouple applications, build serverless workflows, and automate CI/CD pipelines.

- **Amazon SQS (Simple Queue Service)**: Fully managed message queuing service used to decouple microservices and distributed systems.
- **Amazon SNS (Simple Notification Service)**: Pub/Sub push notification service for sending messages to emails, SMS, mobile push, or SQS queues.
- **Amazon EventBridge**: Serverless event bus service that connects applications using event data from your own apps, integrated SaaS apps, and AWS services.
- **AWS Step Functions**: Serverless visual workflow orchestrator to chain AWS Lambda functions and services into resilient microservice workflows.
- **AWS Developer Suite (CI/CD)**:
  - **AWS CodeCommit**: Managed source control service hosting secure Git repositories.
  - **AWS CodeBuild**: Fully managed build service that compiles code, runs unit tests, and produces deployment packages.
  - **AWS CodeDeploy**: Automates application deployments to EC2, Fargate, Lambda, or on-premises.
  - **AWS CodePipeline**: Continuous Integration and Continuous Delivery (CI/CD) pipeline orchestrator.
- **AWS X-Ray**: Distributed tracing tool that helps developers analyze and debug production microservice applications.
- **AWS Systems Manager (SSM)**: Central operational dashboard to manage AWS resources, execute commands remotely (**Run Command**), manage patches (**Patch Manager**), and access shell sessions securely without opening SSH ports (**Session Manager**).

---

## Official AWS Reference Links

To verify or explore any of the core services covered in Domain 3, consult these official AWS documentation portals:

- 📚 [AWS Documentation Home](https://docs.aws.amazon.com/)
- 💻 [Amazon EC2 User Guide for Linux Instances](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html)
- 🗄️ [Amazon S3 User Guide & Storage Classes](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html)
- 🌐 [Amazon VPC User Guide](https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html)
- 🗃️ [Amazon RDS User Guide](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Welcome.html)
- 📦 [AWS Database Migration Service (DMS) User Guide](https://docs.aws.amazon.com/dms/latest/userguide/Welcome.html)
- 🤖 [Amazon Bedrock Documentation](https://docs.aws.amazon.com/bedrock/)
