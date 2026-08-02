## Shared Responsibility Model

Security and compliance on AWS is a shared model between AWS and the customer. Understanding where AWS responsibility ends and customer responsibility begins is crucial for both security governance and exam success.

```
+-------------------------------------------------------------------------+
|                    CUSTOMER RESPONSIBILITY (Security IN the Cloud)       |
|  - Customer Data (Encryption at rest & in transit)                      |
|  - Identity & Access Management (IAM Users, Roles, MFA, Password rules)  |
|  - OS Configuration, Patching, and Updates (for EC2 instances)          |
|  - Network Firewall Rules (Security Group rules, NACL entries)           |
|  - Client-side & Server-side Data Encryption Configuration               |
+-------------------------------------------------------------------------+
|                      AWS RESPONSIBILITY (Security OF the Cloud)         |
|  - Physical Security of Data Centers (Security guards, biometrics)      |
|  - Server Hardware, Host OS, Virtualization Hypervisors                 |
|  - Global Network Infrastructure (Fiber cables, edge locations)         |
|  - Managed Service Operations (RDS underlying OS, S3 infrastructure)    |
+-------------------------------------------------------------------------+
```

### Shared Responsibility by Service Type

* **Infrastructure Services (IaaS - e.g. Amazon EC2, Amazon VPC)**:
  - **AWS**: Manages physical infrastructure, hypervisor, host hardware, and network facilities.
  - **Customer**: Manages guest operating system (updates & security patches), installed software, firewall rules (Security Groups), and IAM permissions.
* **Container / Managed Services (PaaS - e.g. Amazon RDS, Amazon Elastic Beanstalk)**:
  - **AWS**: Manages the underlying OS, database engine installation, security patching, hardware maintenance, and data backups.
  - **Customer**: Manages database access permissions, network connection settings, table structures, and data encryption options.
* **Abstracted / Serverless Services (SaaS - e.g. Amazon S3, DynamoDB, AWS Lambda)**:
  - **AWS**: Manages all underlying infrastructure, operating systems, software runtime engines, and scaling.
  - **Customer**: Responsible ONLY for managing access rights (IAM policies), bucket policies, API endpoint security, and data classification.

> [!EXAM-TIP]
> The exam will present scenarios asking "Who is responsible for X?"
> - Patching the OS on EC2 -> **Customer**
> - Patching the OS underlying RDS -> **AWS**
> - Physical security of server racks -> **AWS**
> - Setting up MFA for IAM users -> **Customer**
> - Configuring Security Group rules -> **Customer**

---

## AWS Identity and Access Management (IAM)

AWS IAM controls access to AWS resources securely using granular permissions, authentication, and authorization rules.

* **AWS Account Root User**: The single account principal created when the AWS account is first opened. Has complete, unrestricted access to ALL resources and billing.
  - *Best Practice*: Delete root access keys immediately, lock down root credentials with hardware/software MFA, and use root ONLY for initial setup or tasks that explicitly require root (e.g. changing support plan, closing account).
* **IAM Users**: Identities created within your AWS account representing individual people or applications requiring login access.
* **IAM Groups**: Collections of IAM users. Attaching permissions policies to a group applies those permissions to all users within that group automatically.
* **IAM Roles**: An IAM identity with specific permission policies that is **NOT** tied to a single specific user. Roles are assumed temporarily by IAM users, external federated users, or AWS services (e.g. allowing an EC2 instance to read files from S3 securely without embedding hardcoded API credentials).
* **IAM Policies**: JSON documents defining permissions. Contains **Effect** (Allow/Deny), **Principal** (who), **Action** (what API call), **Resource** (ARN target), and **Condition** (when).
* **Principle of Least Privilege**: A foundational security principle specifying that users and services should be granted ONLY the absolute minimal permissions necessary to perform their required job duties.
* **Multi-Factor Authentication (MFA)**: Adds a mandatory secondary verification step (e.g., Virtual authenticator app like Google Authenticator, YubiKey hardware token).
* **AWS IAM Identity Center (successor to AWS Single Sign-On / SSO)**: Centralized management portal to manage single sign-on access across multiple AWS accounts and cloud applications using corporate credentials (e.g., Active Directory, Okta).

> [!EXAM-TIP]
> High-yield IAM concepts:
> 1. Never embed access keys in application code! Use **IAM Roles** attached to compute resources instead.
> 2. An explicit **Deny** in an IAM policy always overrides any **Allow** statement.

---

## Security Controls & Threat Defense Services

AWS offers comprehensive threat prevention, monitoring, and detection tools to shield applications at every layer.

* **Security Groups**: Stateful virtual firewalls attached to individual EC2 instances or network interfaces.
  - Controls traffic at the instance level.
  - Supports **Allow** rules only (all unauthorized traffic is implicitly denied).
  - **Stateful**: If inbound traffic is allowed, return outbound traffic is automatically permitted regardless of outbound rules.
* **Network Access Control Lists (NACLs)**: Stateless virtual firewalls applied at the subnet level.
  - Evaluates traffic entering and leaving an entire subnet.
  - Supports both **Allow** and explicit **Deny** rules.
  - **Stateless**: Inbound and outbound traffic rules must be configured separately.
* **AWS WAF (Web Application Firewall)**: Protects web applications from web exploits (Layer 7 HTTP/HTTPS attacks) like SQL Injection (SQLi), Cross-Site Scripting (XSS), and HTTP floods. Filters incoming traffic based on web ACL rules.
* **AWS Shield**: Managed DDoS (Distributed Denial of Service) protection service.
  - **Shield Standard**: Free service automatically active for all AWS customers; protects against common Layer 3 and Layer 4 network attacks.
  - **Shield Advanced**: Paid tier ($3,000/mo) offering 24/7 access to the DDoS Response Team (DRT), financial protection against scaling costs during attack, and advanced Layer 7 mitigation.
* **Amazon GuardDuty**: Intelligent threat detection service that continuously monitors AWS accounts, EC2 workloads, CloudTrail logs, VPC Flow Logs, and DNS logs using Machine Learning to detect malicious activity or unauthorized behavior.
* **Amazon Macie**: Fully managed data security and data privacy service that uses Machine Learning and pattern matching to discover, classify, and protect sensitive data (such as Personally Identifiable Information / PII, credit cards) stored in **Amazon S3**.
* **Amazon Inspector**: Automated security assessment engine that scans EC2 instances, ECR container images, and AWS Lambda functions for software vulnerabilities and unintended network exposure.
* **AWS Security Hub**: A centralized security dashboard that aggregates, organizes, and prioritizes security alerts and compliance checks from multiple AWS services (GuardDuty, Inspector, Macie, Firewall Manager).

> [!EXAM-TIP]
> Memorize service distinctions:
> - **WAF** = Layer 7 web exploit defense (SQLi, XSS).
> - **Shield** = Layer 3/4 DDoS protection.
> - **GuardDuty** = ML threat detection monitoring logs.
> - **Macie** = Finds sensitive data (PII) in **S3 buckets**.
> - **Inspector** = Scans **EC2 instances & container images** for OS vulnerabilities.

---

## Encryption & Key Management Services

Protecting sensitive data at-rest (stored) and in-transit (moving across networks) is a mandatory cloud security baseline.

* **AWS Key Management Service (KMS)**: Fully managed service that makes it easy to create, manage, and rotate cryptographic keys (KMS keys) used to encrypt data across AWS services (S3, EBS, RDS, DynamoDB). Uses shared hardware.
* **AWS CloudHSM**: Dedicated, single-tenant Hardware Security Module (HSM) appliance under direct customer control in the cloud, designed for strict regulatory compliance requirements (FIPS 140-2 Level 3).
* **AWS Secrets Manager**: Managed service for securely storing, retrieving, and automatically rotating database credentials, API keys, and secret tokens.
* **AWS Systems Manager Parameter Store**: A capability of AWS Systems Manager that provides secure, hierarchical storage for configuration data management and secrets (passwords, strings, license keys).
* **AWS Certificate Manager (ACM)**: Service used to easily provision, manage, and deploy public and private Secure Sockets Layer/Transport Layer Security (SSL/TLS) certificates for encryption in-transit with AWS services like CloudFront and Elastic Load Balancing.

> [!EXAM-TIP]
> - Need automatic password/credential rotation for database passwords? -> **AWS Secrets Manager**.
> - Need dedicated single-tenant hardware for encryption keys due to regulatory compliance? -> **AWS CloudHSM**.

---

## Compliance, Governance & Auditing Tools

AWS provides automated governance tools to help organizations comply with global standards (PCI-DSS, HIPAA, GDPR, SOC 1/2/3).

* **AWS Artifact**: Free self-service portal providing instant access to AWS security and compliance reports (SOC reports, PCI certificates) and legal Agreements (such as Business Associate Addendum - BAA for HIPAA compliance).
* **AWS Audit Manager**: Continuously collects evidence to automate risk and compliance assessments against industry standards and frameworks.
* **AWS Config**: Service that assesses, audits, and evaluates resource configurations over time. Keeps a detailed inventory and history of configuration changes, alerting when resources drift out of compliance.
* **AWS CloudTrail**: Records and logs all API calls, console actions, and user activity across your AWS infrastructure ("Who did what, when, and from where"). Essential for security auditing and forensic investigation.
* **Amazon CloudWatch**: Monitoring and observability platform that collects operational metrics, system logs, CPU utilization, and triggers automated alarms when operational thresholds are breached.

---

## Official AWS Reference Links

To verify or explore any of the concepts covered in Domain 2, consult these official AWS security and compliance resources:

* 🤝 [AWS Shared Responsibility Model Documentation](https://aws.amazon.com/compliance/shared-responsibility-model/)
* 🔑 [AWS IAM User Guide & Best Practices](https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html)
* 🛡️ [AWS Security Hub Documentation](https://docs.aws.amazon.com/securityhub/)
* 📄 [AWS Artifact Compliance Reports Portal](https://aws.amazon.com/compliance/artifacts/)
* 🔎 [AWS Security Best Practices Whitepaper](https://docs.aws.amazon.com/whitepapers/latest/aws-security-checklist/aws-security-checklist.html)
* 📜 [AWS CloudTrail User Guide](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html)
