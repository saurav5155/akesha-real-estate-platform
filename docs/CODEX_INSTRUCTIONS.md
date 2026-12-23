# CODEX IMPLEMENTATION INSTRUCTIONS

> **Approved migration update:** The original instructions below describe the previous Spring Boot/PostgreSQL implementation. The Google backend migration now uses Auth.js Google OAuth, Next.js server-only API routes, Apps Script and private Sheets, with ImageKit retained. For the target architecture, use [GOOGLE_BACKEND_SETUP.md](GOOGLE_BACKEND_SETUP.md) and [MIGRATION_STATUS.md](MIGRATION_STATUS.md). Keep the old backend available until migration validation is complete.

## Akesha Real Estate – Full-Stack Application

**Primary requirements:** docs/PRD.md  
**Technology:** Next.js + Java Spring Boot + PostgreSQL + ImageKit

You are the senior full-stack developer responsible for implementing the Akesha Real Estate website.

Read the complete PRD before making any implementation decisions.

## 1. Technology Requirements

### Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS
- Next.js App Router
- Axios or Fetch API
- ImageKit-supported frontend integration

### Backend

- Java 21
- Spring Boot
- Spring Security
- Spring Data JPA
- Hibernate
- Maven
- PostgreSQL
- Bean Validation

### Media

- ImageKit Media Library
- ImageKit Upload API
- ImageKit URL transformations
- ImageKit CDN
- ImageKit video optimization and streaming

### Testing

- JUnit
- Mockito
- Postman
- Swagger/OpenAPI

Use a modular monolithic architecture.

The frontend and backend must be separate applications.

Do not create microservices.

Do not implement business APIs using Next.js API routes. Spring Boot is the main business backend.

## 2. Project Requirements

### Customer Website

- Homepage.
- Five initial property categories.
- Category-based property browsing.
- Property listing pages.
- Property detail pages.
- Featured properties.
- Property photographs.
- Property videos.
- WhatsApp contact.
- Instagram and Facebook links.
- Property owner enquiry option.
- Responsive design.
- SEO-friendly public pages.

### Initial Categories

1. Residential
2. Commercial
3. Flats / Apartments
4. Rental Properties
5. Warehouse

Admin can add, edit and remove categories.

Categories must be database-driven.

### Admin Dashboard

- Secure admin login.
- Dashboard overview.
- Property CRUD.
- Category CRUD.
- Photograph uploads.
- Video uploads.
- Featured property management.
- Property availability management.
- Manual customer management.
- Customer interest management.

### Media Requirements

- Approximately 10 photographs per property.
- 2–3 videos per property.
- ImageKit storage.
- ImageKit CDN delivery.
- Responsive image transformations.
- Lazy loading.
- Video thumbnails.
- Adaptive video streaming where supported.
- Secure upload authorization.
- PostgreSQL media metadata.

### Customer Management

- Manual customer data entry.
- Customer records.
- Customer property interests.
- Admin search and filtering.

### WhatsApp

- Direct WhatsApp links are required.
- Automatic bulk messaging is not approved yet.
- Do not implement an automatic bulk-messaging integration until approval.

### Exclusions

- No payment gateway.
- No online property booking.
- No customer login.
- No customer dashboard.
- No owner accounts.
- No agent accounts.
- No mobile application.

## 3. Project Structure

Use the following high-level structure:

akesha-real-estate/
docs/
PRD.md
CODEX_INSTRUCTIONS.md
frontend/
app/
components/
services/
hooks/
types/
lib/
public/
backend/
src/main/java/
src/main/resources/
src/test/java/
README.md
.gitignore

Use Next.js App Router conventions.

Use a standard Spring Boot layered structure.

## 4. Coding Standards

1. Use clean, maintainable code.
2. Follow Java naming conventions.
3. Follow React and TypeScript best practices.
4. Use reusable frontend components.
5. Use DTOs for API request and response objects.
6. Keep business logic in service classes.
7. Keep controllers focused on HTTP requests and responses.
8. Use repositories for database operations.
9. Use centralized exception handling.
10. Validate all incoming data.
11. Use BCrypt for admin passwords.
12. Protect all admin APIs.
13. Use environment variables for secrets.
14. Never commit credentials or API keys.
15. Use database migrations.
16. Write unit tests for important business logic.
17. Keep API response formats consistent.
18. Add useful logging without exposing sensitive information.
19. Make the application responsive.
20. Do not introduce unapproved features.

## 5. ImageKit Integration – Mandatory Architecture

ImageKit is the approved media provider.

Create a dedicated backend media module.

Suggested package structure:

media/
controller/
service/
provider/
dto/
entity/
repository/
config/

Create an abstraction such as:

MediaStorageService

Operations:

- generateUploadAuthorization()
- verifyUploadedAsset()
- registerMedia()
- deleteMedia()
- getMediaDetails()
- generateDeliveryUrl()

Implement an ImageKit adapter behind this abstraction.

Do not spread ImageKit-specific logic throughout property controllers or frontend components.

Keep the system ready for future media-provider migration.

## 6. Secure Upload Workflow

Implement the following workflow.

### Step 1: Admin requests upload authorization

Next.js calls a Spring Boot endpoint.

Example:

POST /api/admin/media/upload-auth

### Step 2: Backend authorization

Spring Boot must:

- Verify admin authentication.
- Verify upload permission.
- Validate the property context.
- Check the current media count.
- Generate a unique token.
- Generate a short-lived expiry.
- Generate the ImageKit signature.
- Return the public key and required upload parameters.

### Step 3: Direct upload

Next.js uploads the selected file directly to ImageKit.

Large files must not unnecessarily pass through the Spring Boot application server.

### Step 4: Upload verification

After upload, Next.js sends the resulting ImageKit asset identifier and property association to Spring Boot.

### Step 5: Backend verification

Spring Boot must use authenticated ImageKit server-side API access to verify:

- Asset ID.
- Asset path.
- File name.
- File size.
- MIME type.
- Actual media type.
- Expected upload folder.
- Property association.

Do not trust browser-provided file metadata without verification.

### Step 6: Database registration

After successful verification, save the media metadata in PostgreSQL.

### Step 7: Display

The customer website loads the verified ImageKit delivery URL.

## 7. ImageKit Security Rules

- The ImageKit private key must only exist on the backend.
- Never expose private keys in Next.js browser code.
- Never use NEXT*PUBLIC* for private credentials.
- Use the public key only where required.
- Generate upload signatures on the backend.
- Use unique upload tokens.
- Use short-lived expiry values, preferably around 5–10 minutes, and never beyond the provider's one-hour maximum.
- Only authenticated admins may request upload authorization.
- Use approved upload folders.
- Validate file type and size on the backend after upload.
- Reject unexpected media.
- Prevent unauthorized media associations.
- Clean up unregistered/orphaned uploads.
- Use HTTPS in production.

Do not assume the signed upload parameters alone enforce all file type, size and count restrictions.

## 8. ImageKit Configuration

Read credentials from environment variables.

Backend environment variables:

IMAGEKIT_PUBLIC_KEY=
IMAGEKIT_PRIVATE_KEY=
IMAGEKIT_URL_ENDPOINT=

Never commit actual credentials.

Provide a safe `.env.example` containing empty placeholders only.

Configure ImageKit through a backend configuration class.

Do not hardcode account-specific endpoints.

## 9. Media Limits and Validation

### Photographs

- Approximately 10 images per property.
- Validate image MIME type.
- Validate actual file content where feasible.
- Enforce configurable maximum file size.
- Generate responsive display variants.
- Optimize image delivery.

### Videos

- 2–3 videos per property.
- Validate video MIME type and size.
- Use the current ImageKit account's upload-size limit.
- Use configurable application limits.
- Generate thumbnails.
- Use adaptive streaming where supported.
- Do not autoplay.
- Use preload="none" or metadata-only loading.

The free ImageKit plan currently has a 100 MB video upload limit. Do not hardcode provider plan limits as permanent application rules. Keep application limits configurable.

## 10. Image Optimization

Use ImageKit transformations for:

- Homepage thumbnails.
- Property listing thumbnails.
- Property detail images.
- Responsive mobile images.
- Desktop gallery images.

Prefer automatic format optimization.

Support AVIF and WebP when appropriate.

Use appropriate image quality settings.

Avoid sending full-resolution photographs to small display areas.

Use lazy loading for below-the-fold images.

Use Next.js Image or the supported ImageKit integration.

Configure remote image hosts safely.

## 11. Video Optimization

- Generate or reference video thumbnails.
- Use adaptive bitrate streaming where supported.
- Do not autoplay.
- Use preload="none" or metadata-only loading.
- Load the video only when the customer chooses playback.
- Provide proper player controls.
- Handle loading and playback errors.
- Ensure mobile compatibility.

## 12. CDN and Caching

Use ImageKit's integrated CDN.

Requirements:

- Deliver property media using ImageKit URLs.
- Use responsive transformations.
- Use stable, versioned asset URLs.
- Cache unchanged media efficiently.
- Avoid adding random query parameters on every request.
- Avoid unnecessary cache purges.
- Use a new versioned asset URL when media is replaced.
- Test cache headers and browser caching.

Do not add a second CDN in front of ImageKit without a separately approved architecture.

## 13. Database Design for Media

Create separate entities for PropertyImage and PropertyVideo.

Suggested fields for PropertyImage:

- id
- property_id
- imagekit_file_id
- imagekit_asset_path
- delivery_url
- file_name
- mime_type
- file_size
- width
- height
- is_primary
- display_order
- created_at

Suggested fields for PropertyVideo:

- id
- property_id
- imagekit_file_id
- imagekit_asset_path
- delivery_url
- thumbnail_url
- file_name
- mime_type
- file_size
- duration
- width
- height
- display_order
- created_at

Use appropriate indexes and foreign keys.

Do not store original media binaries in PostgreSQL.

Avoid redundant media fields.

## 14. Media Deletion

When an admin removes media:

1. Validate admin permission.
2. Validate property ownership/association.
3. Delete or queue deletion of the provider asset.
4. Update database records.
5. Handle provider failures.
6. Log deletion errors.
7. Provide retry handling for failed deletions.

Avoid accidental loss of media when property updates fail.

## 15. ImageKit Usage Monitoring

The initial plan is ImageKit Forever Free.

Current published free-plan limits:

- 3 GB storage.
- 20 GB monthly bandwidth.
- 500 monthly video processing units.
- 100 MB maximum video upload size per file.
- 2 user seats.
- No custom media domain.

These limits are provider-specific and may change.

Implement:

- Usage documentation.
- Developer usage monitoring instructions.
- Upload failure handling.
- Clear error messages when storage or processing limits are reached.
- Monitoring instructions for bandwidth and processing consumption.

Do not assume unlimited free usage.

Do not silently upgrade to a paid plan.

Do not enable paid services without explicit project-owner approval.

When the project approaches a limit, report it and recommend an upgrade or optimization.

## 16. Backend API Design

Propose and implement APIs for:

Authentication:

- POST /api/auth/login
- POST /api/auth/logout
- GET /api/auth/me

Properties:

- GET /api/properties
- GET /api/properties/{id}
- POST /api/admin/properties
- PUT /api/admin/properties/{id}
- DELETE /api/admin/properties/{id}

Categories:

- GET /api/categories
- POST /api/admin/categories
- PUT /api/admin/categories/{id}
- DELETE /api/admin/categories/{id}

Media:

- POST /api/admin/media/upload-auth
- POST /api/admin/properties/{id}/media
- DELETE /api/admin/media/{mediaId}
- GET /api/properties/{id}/media

Customers:

- GET /api/admin/customers
- POST /api/admin/customers
- PUT /api/admin/customers/{id}
- DELETE /api/admin/customers/{id}

Enquiries:

- POST /api/enquiries
- GET /api/admin/enquiries

These endpoints are an initial proposal. Review request/response formats, authorization and validation before implementation.

## 17. Development Workflow

### Stage 0: Inspect and Plan

- Inspect the existing project.
- Read PRD.md.
- Identify existing files and code.
- Propose architecture.
- Prepare folder structure.
- Prepare database ER diagram.
- Prepare API specifications.
- Design ImageKit integration.
- Identify external services and costs.

Do not overwrite existing files without checking them.

Do not start implementation until the architecture plan is presented for approval.

### Stage 1: Project Setup

- Create Next.js frontend.
- Create Spring Boot backend.
- Configure PostgreSQL.
- Configure environment variables.
- Create README.

### Stage 2: Database and Backend

- Create entities.
- Create repositories.
- Create DTOs.
- Create services.
- Create controllers.
- Add validation.
- Add exception handling.
- Add migrations.
- Document APIs.

### Stage 3: Authentication

- Implement admin login.
- Configure Spring Security.
- Configure BCrypt.
- Protect admin APIs.
- Implement secure frontend access.

### Stage 4: ImageKit Integration

- Configure ImageKit.
- Implement secure upload authorization.
- Implement direct browser uploads.
- Implement asset verification.
- Implement media registration.
- Implement media deletion.
- Implement image transformations.
- Implement video playback.
- Implement CDN delivery.

### Stage 5: Customer Website

- Build homepage.
- Build categories.
- Build property listings.
- Build property details.
- Add image galleries.
- Add video playback.
- Add WhatsApp contact.
- Add social links.
- Add property owner enquiry.

### Stage 6: Admin Dashboard

- Build admin layout.
- Build dashboard.
- Implement property CRUD.
- Implement category CRUD.
- Implement featured property management.
- Implement media management.

### Stage 7: Customer Management

- Manual customer entry.
- Customer list.
- Customer editing and deletion.
- Customer interest management.

### Stage 8: Integration and Testing

- Connect frontend and backend.
- Test admin authentication.
- Test property APIs.
- Test media uploads.
- Test media verification.
- Test media deletion.
- Test CDN delivery.
- Test mobile performance.
- Test slow network behaviour.
- Test error handling.

### Stage 9: Deployment

- Prepare production environment.
- Configure secrets.
- Configure domain.
- Configure SSL.
- Deploy applications.
- Verify media delivery.
- Verify usage monitoring.

## 18. Rules for Codex

- Work only on the current approved stage.
- Explain the purpose of each major module.
- Report every file created or modified.
- Run relevant tests after implementation.
- Do not claim tests passed unless they were actually run.
- Report errors honestly.
- Do not skip security.
- Do not generate dummy functionality that appears to work but is not connected to the backend.
- Do not hardcode sample property data in production pages.
- Use seed data only for development.
- Do not add unapproved features.
- Do not upgrade external services without approval.
- Ask for clarification when a requirement is ambiguous.
- Stop and request approval before moving to the next major stage.

## 19. First Task

Read:

- docs/PRD.md
- docs/CODEX_INSTRUCTIONS.md

Inspect the current repository.

Prepare:

1. Architecture proposal.
2. Frontend folder structure.
3. Backend folder structure.
4. Database ER diagram.
5. Entity relationship explanation.
6. API endpoint list.
7. Authentication design.
8. ImageKit media architecture.
9. Secure upload workflow.
10. CDN and caching strategy.
11. Media database design.
12. Environment configuration requirements.
13. Usage-limit and cost-management approach.
14. Implementation roadmap.

Do not write application code yet.

Wait for my approval before starting Stage 1.
