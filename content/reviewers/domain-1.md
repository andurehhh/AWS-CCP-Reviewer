## Introduction to Cloud Computing

Cloud computing is the on-demand delivery of IT resources—including compute power, storage, databases, networking, and software—over the internet with pay-as-you-go pricing. Instead of purchasing, owning, and maintaining physical data centers and servers, organizations can access technology services on an as-needed basis from a cloud provider like Amazon Web Services (AWS).

- **On-Demand Self-Service**: Provision resources instantly without requiring human intervention from AWS support.
- **Broad Network Access**: Capabilities are available over the network and accessed through standard mechanisms (web browsers, CLI, SDKs, APIs).
- **Multi-Tenant Resource Pooling**: Physical resources are pooled to serve multiple customers dynamically, while maintaining strict isolation between tenant workloads.
- **Rapid Elasticity**: Automatically scale capacity up or down to match fluctuating application demand.
- **Measured Service**: Resource usage is monitored, controlled, and reported transparently, allowing customers to pay strictly for what they consume.

> [!TAKEAWAY]
> Traditional IT relies on heavy upfront **Capital Expenditures (CapEx)** for hardware and facilities. Cloud computing transforms IT infrastructure into flexible **Operational Expenditures (OpEx)**, allowing businesses to pay for IT as a utility.

---

## Six Advantages of Cloud Computing

AWS defines six core technical and financial advantages that drive cloud adoption for startups, enterprises, and public sector organizations.

1. **Trade Fixed Expense for Variable Expense**: Replace heavy upfront hardware costs with variable pay-as-you-go expenses that scale directly with actual resource consumption.
2. **Benefit from Massive Economies of Scale**: AWS aggregates usage from hundreds of thousands of active customers, achieving higher efficiency that translates into continuous price reductions for customers.
3. **Stop Guessing Capacity**: Eliminate server capacity estimation errors. Scale up instantly during peak demand traffic and scale down when traffic subsides.
4. **Increase Speed and Agility**: Reduce the time required to provision new IT infrastructure from weeks or months down to just a few seconds or minutes with automated API calls.
5. **Stop Spending Money Running and Maintaining Data Centers**: Eliminate "undifferentiated heavy lifting"—racking servers, cooling facilities, managing power, and physical security—so teams can focus on core business applications.
6. **Go Global in Minutes**: Easily deploy applications in multiple AWS Regions worldwide with a few clicks, delivering lower latency and a better user experience globally.

> [!EXAM-TIP]
> Expect direct exam questions asking to identify "which of the following is an advantage of cloud computing." Be sure to recognize phrasing like "Stop guessing capacity" and "Trade CapEx for OpEx."

---

## Cloud Deployment Models

Organizations adopt different deployment architectures depending on legacy systems, compliance mandates, and operational needs.

- **Public Cloud (Cloud-Based)**: Applications are fully deployed in the cloud, and all components run on AWS cloud infrastructure. Organizations migrate existing applications or build cloud-native systems.
- **On-Premises (Private Cloud)**: Resources are deployed locally in a private data center using virtualization (e.g. VMware, OpenStack). Retains full physical control but carries heavy CapEx and physical hardware maintenance.
- **Hybrid Cloud**: Connects on-premises infrastructure with AWS cloud resources. Organizations retain sensitive legacy data or compliance workloads locally while using AWS for scalable compute and backup storage.
- **Multi-Cloud**: Using multiple public cloud providers (e.g. AWS + Azure + GCP) to avoid vendor lock-in or leverage specific specialized services.

> [!NOTE]
> Key AWS services that power **Hybrid Cloud** deployments include **AWS Direct Connect** (dedicated physical connection), **AWS Outposts** (native AWS hardware on-premise), and **AWS Storage Gateway**.

---

## Cloud Migration Framework & Strategies (The 7 Rs)

Migrating workloads to AWS involves selecting the appropriate strategy for each application based on cost, urgency, and architecture complexity.

- **Rehost ("Lift and Shift")**: Move applications to AWS without making architecture changes (e.g., converting physical servers directly into EC2 instances). Fast and low risk.
- **Replatform ("Lift, Tinker, and Shift")**: Make minor optimizations (e.g. moving a self-hosted database on EC2 to managed Amazon RDS) without changing the core application code.
- **Refactor / Re-architect**: Redesign applications to be cloud-native (e.g., breaking a monolithic application into microservices using AWS Lambda and SQS). Takes longer but yields maximum agility and cost optimization.
- **Repurchase ("Drop and Shop")**: Replace an existing custom application with a commercial Software-as-a-Service (SaaS) solution (e.g. moving from on-prem email server to Microsoft 365 or Salesforce).
- **Retain**: Keep legacy applications in their current environment because migration cost outweighs benefits or due to regulatory compliance.
- **Retire**: Decommission obsolete applications that are no longer needed.
- **Relocate**: Move hypervisor-based virtual machines directly to VMware Cloud on AWS without rewriting software or changing OS configurations.

> [!EXAM-TIP]
> The exam frequently asks about **Rehost** ("Lift and Shift" with zero code changes) vs **Replatform** (switching to managed services like RDS) vs **Refactor** (rearchitecting to serverless/microservices).

---

## AWS Global Infrastructure

AWS operates a global infrastructure footprint designed to deliver low-latency performance, high fault tolerance, and high availability worldwide.

```
+-----------------------------------------------------------------------+
|                              AWS GLOBAL                               |
|                                                                       |
|  +-----------------------------------------------------------------+  |
|  |                           AWS REGION                            |  |
|  |  +------------------+  +------------------+  +------------------+  |
|  |  |   AVAILABILITY   |  |   AVAILABILITY   |  |   AVAILABILITY   |  |
|  |  |   ZONE 1 (AZ-1)  |  |   ZONE 2 (AZ-2)  |  |   ZONE 3 (AZ-3)  |  |
|  |  | [  Data Center ] |  | [  Data Center ] |  | [  Data Center ] |  |
|  |  +------------------+  +------------------+  +------------------+  |
|  +-----------------------------------------------------------------+  |
|                                                                       |
|  +-----------------------------------------------------------------+  |
|  |                    AWS EDGE INFRASTRUCTURE                      |  |
|  | - Edge Locations (CloudFront CDN, Route 53 DNS caching points)  |  |
|  | - Local Zones (Extend Regions to metropolitan areas)            |  |
|  | - Wavelength Zones (AWS services at the edge of 5G networks)    |  |
|  | - AWS Outposts (Native AWS services on-premises)                |  |
|  +-----------------------------------------------------------------+  |
+-----------------------------------------------------------------------+
```

- **AWS Region**: A geographic cluster of physical data centers located in a specific country/area (e.g. `us-east-1` N. Virginia, `eu-west-1` Ireland). Every Region is isolated from other Regions. Must contain a minimum of **3 or more Availability Zones**.
- **Availability Zone (AZ)**: One or more discrete physical data centers within a Region. Each AZ has independent redundant power, cooling, physical security, and networking. AZs in the same Region are separated by miles to prevent single-event failures, but connected via ultra-low latency fiber networking.
- **Edge Locations**: Caching sites that run AWS CloudFront (CDN) and Amazon Route 53 (DNS) to cache static and dynamic content closer to end users for ultra-low latency delivery.
- **AWS Local Zones**: Places AWS compute, storage, and database services closer to large population centers where no full AWS Region exists, enabling sub-10 millisecond latency for local applications.
- **AWS Wavelength**: Embedded AWS compute and storage services inside 5G telecom provider networks (like Verizon/AT&T) for ultra-low latency mobile application workloads.
- **AWS Outposts**: Physical AWS rack hardware delivered and installed in your on-premises data center, running native AWS infrastructure managed via the AWS console.

> [!EXAM-TIP]
> Key infrastructure facts for the CLF-C02 exam:
>
> 1. Every standard AWS Region consists of a minimum of **3 Availability Zones**.
> 2. Data in an AWS Region is NEVER replicated to another Region automatically unless you explicitly configure cross-region replication!

---

## AWS Well-Architected Framework

The AWS Well-Architected Framework provides architectural guidelines and best practices across **6 core pillars** to help cloud architects build resilient, secure, and cost-effective infrastructure.

### 1. Operational Excellence

Focuses on running and monitoring systems to deliver business value, and continually improving supporting processes and procedures.

- _Key Principles_: Perform operations as code, make small/reversible changes, refine operations procedures frequently, anticipate failure, and learn from operational failures.

### 2. Security

Focuses on protecting data, systems, and assets while delivering business value through risk assessments and mitigation strategies.

- _Key Principles_: Implement a strong identity foundation (least privilege), enable traceability (logging/CloudTrail), apply security at all layers (defense in depth), protect data at rest and in transit, keep people away from data.

### 3. Reliability

Focuses on ensuring a workload performs its intended function correctly and consistently when expected, including recovering automatically from failures.

- _Key Principles_: Automatically recover from failure, test recovery procedures, scale horizontally to increase availability, stop guessing capacity, manage change in automation.

### 4. Performance Efficiency

Focuses on using computing resources efficiently to meet system requirements, and maintaining that efficiency as demand changes and technology evolves.

- _Key Principles_: Democratize advanced technologies, go global in minutes, use serverless architectures, experiment more often, consider mechanical sympathy.

### 5. Cost Optimization

Focuses on avoiding unnecessary costs, understanding spending patterns, and choosing the most cost-effective resources without compromising performance.

- _Key Principles_: Adopt a consumption model, measure overall efficiency, stop spending money on heavy lifting, analyze and attribute expenditure.

### 6. Sustainability

Focuses on minimizing the environmental impact of running cloud workloads, maximizing resource utilization, and reducing energy consumption.

- _Key Principles_: Understand your impact, establish sustainability goals, maximize utilization, adopt new and more efficient hardware/software offerings, use managed services.

---

## Official AWS Reference Links

To verify or explore any of the concepts covered in Domain 1, consult these official AWS documentation pages and whitepapers:

- 📄 [AWS Certified Cloud Practitioner (CLF-C02) Official Exam Guide](https://d1.awsstatic.com/training-and-certification/docs-cloud-practitioner/AWS-Certified-Cloud-Practitioner_Exam-Guide.pdf)
- 📖 [Overview of Amazon Web Services Whitepaper](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/introduction.html)
- 🏛️ [AWS Well-Architected Framework Whitepaper](https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html)
- 🌍 [AWS Global Infrastructure Map & Information](https://aws.amazon.com/about-aws/global-infrastructure/)
- 🚀 [AWS Prescriptive Guidance: 6 Strategies for Migrating Applications to the Cloud](https://docs.aws.amazon.com/prescriptive-guidance/latest/strategy-option-analysis/welcome.html)
