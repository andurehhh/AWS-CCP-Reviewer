## AWS Pricing Models & Free Tier Framework

AWS offers transparent pricing based on three fundamental drivers: **Compute** (charged per second/hour), **Storage** (charged per GB/month), and **Data Transfer Out** (data moving OUT of AWS data centers). Inbound data transfer and data transfer between AWS services in the same Region are typically free.

### AWS Free Tier Offerings

AWS provides a Free Tier across three distinct model types for new and existing accounts:

* **Always Free**: Offers that do not expire and remain available to all AWS customers indefinitely.
  - *Examples*: 1 Million free AWS Lambda requests/month, 25 GB of Amazon DynamoDB storage, 1 Million Amazon SQS requests/month.
* **12 Months Free**: Available for 12 months starting from your initial AWS account creation date.
  - *Examples*: 750 hours/month of Linux/Windows EC2 `t2.micro` or `t3.micro` instances, 750 hours/month of Amazon RDS, 5 GB of S3 Standard storage.
* **Trials**: Short-term trial periods starting from the day a specific service is first activated.
  - *Examples*: 30-day free trial of Amazon GuardDuty, 15-day free trial of Amazon Inspector, 30-day trial of AWS Secrets Manager.

> [!EXAM-TIP]
> Crucial Billing Fact: Exceeding Free Tier allocations incurs standard pay-as-you-go billing rates automatically. Setting up **AWS Budgets** alerts immediately after account creation is a recommended best practice.

---

## AWS Organizations and Consolidated Billing

AWS Organizations allows centralized account governance, consolidated billing, and policy enforcement across multiple AWS accounts.

```
+-----------------------------------------------------------------------+
|                           AWS ORGANIZATIONS                           |
|                                                                       |
|                     [ PAYING / MANAGEMENT ACCOUNT ]                   |
|                        - Single Consolidated Bill                     |
|                        - Aggregated Volume Discounts                  |
|                                    |                                  |
|            +-----------------------+-----------------------+          |
|            |                                               |          |
|    [ PRODUCTION OU ]                               [ DEVELOPMENT OU ] |
|    - Account A (Prod App)                          - Account C (Dev)  |
|    - Account B (Prod DB)                           - Account D (Test) |
|    (Restricted via SCP)                            (Restricted via SCP)|
+-----------------------------------------------------------------------+
```

### Key Features & Benefits

* **Consolidated Billing**: Combines usage across all member accounts into a single monthly bill delivered to the Management Account.
* **Volume Discounts**: Aggregates usage across all linked accounts to reach volume discount tiers faster (e.g. combined S3 storage tiers or EC2 usage discounts).
* **Organizational Units (OUs)**: Logical hierarchical groupings of AWS accounts to structure governance by department, environment (Prod/Dev), or region.
* **Service Control Policies (SCPs)**: Centralized JSON policies applied to the Root, OUs, or individual accounts to specify the maximum permissions available to IAM entities within those accounts.
* **AWS Control Tower**: Automated service that sets up a secure, multi-account AWS environment ("landing zone") governed by AWS Organizations and SCP guardrails.

> [!EXAM-TIP]
> Exam distinctions for AWS Organizations:
> 1. Service Control Policies (SCPs) specify **permission boundaries**—they do NOT grant permissions directly, but restrict what IAM policies can allow.
> 2. Consolidated Billing combines usage metrics across accounts for volume pricing discounts!

---

## Cost Management, Forecasting, and Optimization Tools

AWS provides dedicated tools to estimate, track, visualize, and control cloud spending across your organization.

* **AWS Pricing Calculator**: A free web-based planning tool to model and estimate architecture costs **BEFORE** building or deploying workloads on AWS (pre-deployment).
* **AWS Cost Explorer**: An interactive reporting tool that visualizes historical spend (up to 12 months back) and forecasts future costs (up to 12 months ahead). Allows filtering by service, tag, account, or region.
* **AWS Budgets**: Setting custom cost or usage thresholds and receiving automated alerts (via Email or SNS notifications) when actual or forecasted cost/usage exceeds specified budget limits. Supports cost, usage, RI utilization, and Savings Plans budgets.
* **AWS Cost & Usage Report (CUR)**: The single most comprehensive, detailed AWS dataset containing granular line-item cost details, delivered to an S3 bucket in CSV or Parquet format for data warehouse analysis.
* **AWS Cost Categories**: Allows grouping of costs into custom business categories (e.g. Team, Cost Center, Environment) using resource tags and account IDs.
* **AWS Resource Tags**: Metadata key-value pairs assigned to AWS resources (e.g., `Environment: Production`, `Owner: Finance`) used for cost allocation tracking and reporting.

---

## AWS Support Plans

AWS offers structured technical Support Plans tailored to different operational needs. (Note: Legacy Developer and Business plans were replaced by Business Support+).

| Support Plan | Target Audience | Technical Support Access | Response Times (SLA) | Key Enterprise Features |
| :--- | :--- | :--- | :--- | :--- |
| **Basic** | All AWS Customers | Customer Service & Communities only | N/A | None |
| **Business Support+** | Production Workloads (Min. $29/mo) | 24/7 Phone, Web Chat & Email | < 1h (Production System Down), < 4h (System Impaired) | None |
| **Enterprise Support** | Mission-Critical (Min. $5,000/mo) | 24/7 Phone, Web Chat & Email | **< 15 min** (Business-Critical System Down) | Designated TAM, Concierge Billing, AWS Infrastructure Event Management (IEM) |
| **Unified Operations** | Massive Scale (Min. $50,000/mo) | 24/7 Phone, Web Chat & Email | **< 5 min** (Via Incident Management Engineers) | All Enterprise features + Incident Management Engineers (IMEs) |

---

## AWS Trusted Advisor

AWS Trusted Advisor is an online tool that acts as a customized cloud expert, evaluating your AWS environment in real-time and providing actionable recommendations across **5 core pillars**.

1. **Cost Optimization**: Identifies unused, idle, or underutilized resources (e.g., unattached EBS volumes, idle RDS DB instances, unassociated Elastic IPs).
2. **Performance**: Checks service limits, network throughput bottlenecks, and unoptimized DB engine settings.
3. **Security**: Evaluates security settings (e.g., open S3 bucket permissions, unrestricted Security Group ports like SSH 22 open to 0.0.0.0/0, missing root MFA).
4. **Fault Tolerance**: Inspects missing backups, unconfigured RDS Multi-AZ failover, and Auto Scaling configurations.
5. **Service Limits**: Tracks resource usage against AWS regional quota limits to prevent accidental service disruption.

---

## Official AWS Reference Links

To verify or explore any of the billing and support topics covered in Domain 4, consult these official AWS portals:

* 🎁 [AWS Free Tier Official Portal & Category List](https://aws.amazon.com/free/)
* 🧮 [AWS Pricing Calculator Tool](https://calculator.aws/)
* 🏢 [AWS Organizations User Guide](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_introduction.html)
* 🎧 [AWS Support Plans Comparison Matrix](https://aws.amazon.com/premiumsupport/plans/)
* 📊 [AWS Cost Explorer Documentation](https://docs.aws.amazon.com/cost-management/latest/userguide/ce-what-is.html)
* 💡 [AWS Trusted Advisor Best Practice Checks](https://aws.amazon.com/premiumsupport/technology/trusted-advisor/)
