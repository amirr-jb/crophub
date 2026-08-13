# CropHub — Technical Debt Plan

## Overview
This document identifies technical debt deliberately or unavoidably introduced during CropHub's 48-hour development window. Each item is classified by priority to distinguish debt that is acceptable short-term from debt requiring near-term or immediate attention, per the exam brief's guidance.

**Priority definitions used below:**
- **Acceptable temporarily** — reasonable trade-off for the exam scope, low risk at current scale
- **Scheduled for future resolution** — should be fixed in the next development iteration, not urgent
- **Critical** — would need attention before any real-world/production use beyond this exam

---

### TD-01 — Open database network access
**Debt:** MongoDB Atlas Network Access is configured to allow connections from any IP address (0.0.0.0/0).
**Cause:** Required so the deployed app on Render (which has dynamic outbound IPs on the free tier) can reach the database, without manually maintaining an IP allowlist under exam time pressure.
**Impact:** Increases the attack surface — the database is reachable from anywhere, relying entirely on the database username/password for protection rather than network-level restriction.
**Priority:** Critical (if this were a production system); Acceptable temporarily (for exam scope, since credentials are strong and the dataset contains no sensitive financial data).
**Proposed Resolution:** In a future version, restrict Network Access to Render's static outbound IP (available on paid tiers) or migrate to a VPC-peered database.

---

### TD-02 — No admin self-provisioning flow
**Debt:** There is no in-app way to create an Administrator account; the registration form only offers Farmer/Buyer roles.
**Cause:** Deliberate — allowing self-service admin signup would let any user grant themselves administrative access, a security risk. Building a secure invite/approval flow was out of scope for 48 hours.
**Impact:** Admin accounts must currently be created by directly editing a user's `role` field in MongoDB Atlas, which does not scale and requires database access.
**Priority:** Scheduled for future resolution.
**Proposed Resolution:** Add a seed script or CLI command to create the first admin account, and/or an "invite admin" flow gated behind an existing admin's approval.

---

### TD-03 — No validation on produce image URLs
**Debt:** The `imageUrl` field accepts any string with no validation that it is a direct, renderable image file link (identified in testing, TC-13).
**Cause:** Time constraint; input validation for URL format/content-type was deprioritized against core CRUD and ordering functionality.
**Impact:** Farmers can accidentally submit a non-image URL (e.g. a webpage link), resulting in a blank image on their listing card. Documented as a known limitation in the User Manual in the meantime.
**Priority:** Scheduled for future resolution.
**Proposed Resolution:** Add server-side validation (e.g. checking the URL ends in a known image extension, or a HEAD request checking `Content-Type`) and/or replace with a proper file-upload feature.

---

### TD-04 — No real file-upload capability for listing photos
**Debt:** Farmers can only supply an external image URL; there is no way to upload a photo directly from their device.
**Cause:** File upload requires additional infrastructure (object storage such as Cloudinary or AWS S3, plus upload-handling middleware) that was not achievable within the time budget alongside core marketplace functionality.
**Impact:** Reduces usability for farmers without existing hosted images; the seed data uses a mix of verified stock photos and generated placeholder images as a workaround.
**Priority:** Scheduled for future resolution.
**Proposed Resolution:** Integrate a cloud storage provider (e.g. Cloudinary free tier) with an upload endpoint and update the listing form to support direct file selection.

---

### TD-05 — No automated test suite
**Debt:** All testing (see Testing Report) was performed manually; no unit or integration tests exist in code (e.g. via Jest or Mocha).
**Cause:** Writing and maintaining automated tests alongside a from-scratch build was not feasible within 48 hours without cutting core functionality.
**Impact:** Regression risk increases as the codebase grows; manual re-testing is required after every change, which does not scale for ongoing maintenance.
**Priority:** Scheduled for future resolution.
**Proposed Resolution:** Introduce Jest for unit tests on critical logic (e.g. the atomic stock-deduction query, JWT middleware) and Supertest for API integration tests, prioritizing the highest-risk endpoints first (auth, orders).

---

### TD-06 — No rate limiting or brute-force protection on auth routes
**Debt:** The `/api/auth/login` and `/api/auth/register` endpoints have no request throttling.
**Cause:** Out of scope for the core functional requirements within the time available; not part of the prioritized "Must have" list.
**Impact:** The login endpoint is currently vulnerable to brute-force password guessing at scale.
**Priority:** Critical for any real deployment beyond the exam context.
**Proposed Resolution:** Add a rate-limiting middleware (e.g. `express-rate-limit`) restricting login attempts per IP within a time window.

---

### TD-07 — Orders are single-listing only (no cart)
**Debt:** A buyer can only order from one listing at a time; there is no multi-item cart or checkout flow.
**Cause:** Deliberate scope decision made during requirements analysis (Phase 1) to fit the effort estimate within 48 hours — documented at the time as a MoSCoW "Won't have" for this iteration.
**Impact:** Buyers wanting produce from multiple farmers/listings must place multiple separate orders.
**Priority:** Acceptable temporarily — this was an explicit, justified scope cut, not an oversight.
**Proposed Resolution:** Introduce a `Cart` model and checkout flow that creates multiple `Order` documents from one buyer action in a future version.

---

### TD-08 — No payment gateway integration
**Debt:** Orders are recorded in the system but no actual payment is processed; `status` remains conceptual (`pending`/`confirmed`) with no real transaction backing it.
**Cause:** Explicitly out of scope per the original MoSCoW prioritization — integrating a real payment provider (e.g. Paystack, for the Ghanaian market) was deferred to keep the 48-hour build achievable.
**Impact:** CropHub currently functions as an order-coordination tool rather than a full transactional marketplace; payment must happen off-platform.
**Priority:** Acceptable temporarily for this iteration, but Critical before any real-world pilot with paying users.
**Proposed Resolution:** Integrate a regional payment gateway (e.g. Paystack or MTN Mobile Money API) into the order-confirmation flow.

---

## Summary Table

| ID | Debt | Priority |
|---|---|---|
| TD-01 | Open database network access | Critical (production) / Acceptable (exam) |
| TD-02 | No admin self-provisioning | Scheduled |
| TD-03 | No image URL validation | Scheduled |
| TD-04 | No file upload for images | Scheduled |
| TD-05 | No automated test suite | Scheduled |
| TD-06 | No auth rate limiting | Critical |
| TD-07 | No multi-item cart | Acceptable (explicit scope cut) |
| TD-08 | No payment integration | Acceptable (exam) / Critical (production) |
