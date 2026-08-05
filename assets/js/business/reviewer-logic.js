// ==========================================================================
// REVIEWER BUSINESS LOGIC LAYER
// Pure functions for processing markdown into HTML, extracting TOC headers,
// slugifying anchors, and wrapping callout boxes & visual diagrams.
// ==========================================================================

export function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function extractTOC(markdownText) {
  const h2Regex = /^##\s+(.+)$/gm;
  const toc = [];
  let match;

  while ((match = h2Regex.exec(markdownText)) !== null) {
    const rawTitle = match[1].trim();
    const title = rawTitle.replace(/[*_`]/g, "");
    const id = slugify(title);
    toc.push({ id, title });
  }

  return toc;
}

export function renderTOCMarkup(tocItems) {
  if (!tocItems || !tocItems.length) return "";
  return tocItems
    .map(
      (item) => `
    <li class="toc-item">
      <a class="toc-link" href="#${item.id}">${item.title}</a>
    </li>`
    )
    .join("");
}

export function parseMarkdownToHTML(markdownText) {
  let html = "";
  if (typeof window.marked !== "undefined") {
    html = window.marked.parse(markdownText);
  } else {
    html = markdownText
      .replace(/^### (.*$)/gim, "<h3>$1</h3>")
      .replace(/^## (.*$)/gim, "<h2>$1</h2>")
      .replace(/^# (.*$)/gim, "<h1>$1</h1>")
      .replace(/^\> (.*$)/gim, "<blockquote>$1</blockquote>")
      .replace(/\*\*(.*)\*\*/gim, "<strong>$1</strong>")
      .replace(/\*(.*)\*/gim, "<em>$1</em>")
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\n\n/g, "</p><p>")
      .replace(/([^>])\n/g, "$1<br />");
    html = `<p>${html}</p>`;
  }

  const container = document.createElement("div");
  container.innerHTML = html;

  // Add ids to H2 headings
  const h2Elements = container.querySelectorAll("h2");
  h2Elements.forEach((h2) => {
    const title = h2.textContent.replace(/[*_`]/g, "").trim();
    h2.id = slugify(title);
  });

  // Ensure external links open in a new tab securely
  const anchorElements = container.querySelectorAll("a[href^='http']");
  anchorElements.forEach((a) => {
    a.setAttribute("target", "_blank");
    a.setAttribute("rel", "noopener noreferrer");
    a.classList.add("external-link");
  });

  // Transform blockquotes into Memphis callout panels
  const blockquotes = container.querySelectorAll("blockquote");
  blockquotes.forEach((bq) => {
    const text = bq.innerHTML.trim();

    if (text.includes("[!EXAM-TIP]") || text.includes("[!TIP]")) {
      const callout = document.createElement("div");
      callout.className = "exam-tip";
      callout.innerHTML = `
        <div class="exam-tip-header">&#9889; High-Yield Exam Tip</div>
        <div>${text.replace(/\[!(EXAM-TIP|TIP)\]\s*/g, "")}</div>`;
      bq.parentNode.replaceChild(callout, bq);
    } else if (text.includes("[!TAKEAWAY]") || text.includes("[!IMPORTANT]")) {
      const callout = document.createElement("div");
      callout.className = "key-takeaways";
      callout.innerHTML = `
        <div class="key-takeaways-header">&#128204; Key Takeaways</div>
        <div>${text.replace(/\[!(TAKEAWAY|IMPORTANT)\]\s*/g, "")}</div>`;
      bq.parentNode.replaceChild(callout, bq);
    } else if (text.includes("[!NOTE]")) {
      const callout = document.createElement("div");
      callout.className = "note-box";
      callout.innerHTML = `
        <div class="note-box-header">&#128221; Quick Note</div>
        <div>${text.replace(/\[!NOTE\]\s*/g, "")}</div>`;
      bq.parentNode.replaceChild(callout, bq);
    }
  });

  // Transform ASCII pre/code blocks into rich graphic diagrams
  const codeBlocks = container.querySelectorAll("pre code");
  codeBlocks.forEach((code) => {
    const rawText = code.textContent;

    // 1. AWS Global Infrastructure Diagram
    if (rawText.includes("AWS GLOBAL") && (rawText.includes("AVAILABILITY") || rawText.includes("REGION"))) {
      const diagram = document.createElement("div");
      diagram.className = "visual-diagram visual-diagram--global";
      diagram.innerHTML = `
        <div class="diagram-title">&#127757; AWS Global Infrastructure Architecture</div>
        <div class="diagram-box diagram-box--global">
          <div class="diagram-label">AWS Global Infrastructure</div>
          <div class="diagram-box diagram-box--region">
            <div class="diagram-label">AWS Region (e.g. us-east-1)</div>
            <div class="diagram-grid">
              <div class="diagram-card diagram-card--az">
                <span class="card-icon">&#127970;</span>
                <strong>Availability Zone 1</strong>
                <small>Physical Data Center</small>
              </div>
              <div class="diagram-card diagram-card--az">
                <span class="card-icon">&#127970;</span>
                <strong>Availability Zone 2</strong>
                <small>Physical Data Center</small>
              </div>
              <div class="diagram-card diagram-card--az">
                <span class="card-icon">&#127970;</span>
                <strong>Availability Zone 3</strong>
                <small>Physical Data Center</small>
              </div>
            </div>
          </div>
          <div class="diagram-box diagram-box--edge">
            <span class="card-icon">&#9889;</span>
            <strong>AWS Edge Infrastructure</strong>
            <small>Edge Locations (CloudFront POPs, Route 53), Local Zones, Wavelength & Outposts</small>
          </div>
        </div>`;
      code.parentNode.parentNode.replaceChild(diagram, code.parentNode);
    }

    // 2. Shared Responsibility Model Diagram
    else if (rawText.includes("CUSTOMER RESPONSIBILITY") && rawText.includes("AWS RESPONSIBILITY")) {
      const diagram = document.createElement("div");
      diagram.className = "visual-diagram visual-diagram--shared-resp";
      diagram.innerHTML = `
        <div class="diagram-title">&#128737; Shared Responsibility Model</div>
        <div class="diagram-stack">
          <div class="diagram-panel diagram-panel--customer">
            <div class="panel-header">&#128221; CUSTOMER RESPONSIBILITY &mdash; Security IN the Cloud</div>
            <ul>
              <li><strong>Customer Data:</strong> Encryption at rest & in transit</li>
              <li><strong>IAM Access & Identity:</strong> Users, Roles, MFA, Password Policies</li>
              <li><strong>OS Configuration:</strong> Guest OS patching & updates (EC2)</li>
              <li><strong>Network Firewalls:</strong> Security Groups & NACL rules</li>
            </ul>
          </div>
          <div class="diagram-panel diagram-panel--aws">
            <div class="panel-header">&#128274; AWS RESPONSIBILITY &mdash; Security OF the Cloud</div>
            <ul>
              <li><strong>Physical Data Centers:</strong> Security guards, biometrics, facilities</li>
              <li><strong>Hardware & Infrastructure:</strong> Host servers, routers, switches</li>
              <li><strong>Software & Hypervisors:</strong> Virtualization engine & host OS</li>
              <li><strong>Managed Service Operations:</strong> S3, RDS engine infrastructure</li>
            </ul>
          </div>
        </div>`;
      code.parentNode.parentNode.replaceChild(diagram, code.parentNode);
    }

    // 3. Compute Services Diagram
    else if (rawText.includes("VIRTUAL SERVERS") && rawText.includes("SERVERLESS")) {
      const diagram = document.createElement("div");
      diagram.className = "visual-diagram visual-diagram--compute";
      diagram.innerHTML = `
        <div class="diagram-title">&#9881; AWS Compute Ecosystem</div>
        <div class="diagram-grid diagram-grid--3col">
          <div class="diagram-card diagram-card--compute">
            <div class="card-badge-sm">Virtual Servers</div>
            <strong>Amazon EC2</strong>
            <small>Full control over OS & instance type</small>
          </div>
          <div class="diagram-card diagram-card--compute">
            <div class="card-badge-sm">Serverless</div>
            <strong>AWS Lambda</strong>
            <small>Event-driven code, zero server management</small>
          </div>
          <div class="diagram-card diagram-card--compute">
            <div class="card-badge-sm">Containers</div>
            <strong>ECS / EKS / Fargate</strong>
            <small>Docker & Kubernetes container engines</small>
          </div>
        </div>`;
      code.parentNode.parentNode.replaceChild(diagram, code.parentNode);
    }

    // 4. VPC Architecture Diagram
    else if (rawText.includes("PUBLIC SUBNET") && rawText.includes("PRIVATE SUBNET")) {
      const diagram = document.createElement("div");
      diagram.className = "visual-diagram visual-diagram--vpc";
      diagram.innerHTML = `
        <div class="diagram-title">&#127760; Virtual Private Cloud (VPC) Architecture</div>
        <div class="diagram-box diagram-box--vpc">
          <div class="diagram-label">Amazon VPC (Isolated Virtual Network)</div>
          <div class="diagram-subnet diagram-subnet--public">
            <div class="subnet-header">&#127760; Public Subnet (Route to Internet Gateway)</div>
            <p>Hosts Web Servers, Application Load Balancers (ALB), and NAT Gateways. Direct 2-way internet access.</p>
          </div>
          <div class="diagram-subnet diagram-subnet--private">
            <div class="subnet-header">&#128274; Private Subnet (No Direct Internet Access)</div>
            <p>Hosts Application Backend Servers & Databases (RDS). Outbound internet access only via NAT Gateway.</p>
          </div>
        </div>`;
      code.parentNode.parentNode.replaceChild(diagram, code.parentNode);
    }

    // 5. AWS Organizations Diagram (Nested Boxes in Boxes)
    else if (rawText.includes("AWS ORGANIZATIONS") || (rawText.includes("PAYING") && rawText.includes("PRODUCTION OU"))) {
      const diagram = document.createElement("div");
      diagram.className = "visual-diagram visual-diagram--orgs";
      diagram.innerHTML = `
        <div class="diagram-title">&#127970; AWS Organizations Multi-Account Architecture</div>
        <div class="diagram-box diagram-box--orgs">
          <div class="diagram-label">&#127760; AWS Organization (Root Container)</div>

          <!-- Payer / Management Account Box -->
          <div class="diagram-box diagram-box--payer">
            <div class="subnet-header">&#128081; Paying / Management Account (Payer Account)</div>
            <ul class="org-list">
              <li><strong>Consolidated Billing:</strong> Single monthly invoice for all linked accounts</li>
              <li><strong>Volume Pricing Tiers:</strong> Aggregates usage across accounts to reach volume discount tiers faster</li>
            </ul>
          </div>

          <!-- Organizational Units (OUs) Nested Boxes -->
          <div class="diagram-grid diagram-grid--2col" style="margin-top: 1rem;">
            <div class="diagram-box diagram-box--ou diagram-box--ou-prod">
              <div class="subnet-header">&#128230; Production OU</div>
              <div class="account-pill">&#128187; Account A: Prod App Server</div>
              <div class="account-pill">&#128452; Account B: Prod Database (RDS)</div>
              <div class="scp-tag">&#128737; Governed by Production SCP</div>
            </div>

            <div class="diagram-box diagram-box--ou diagram-box--ou-dev">
              <div class="subnet-header">&#9874; Development OU</div>
              <div class="account-pill">&#128187; Account C: Dev Sandbox</div>
              <div class="account-pill">&#129514; Account D: Staging / Test</div>
              <div class="scp-tag">&#128737; Governed by Dev SCP</div>
            </div>
          </div>
        </div>`;
      code.parentNode.parentNode.replaceChild(diagram, code.parentNode);
    }
  });

  return container.innerHTML;
}
