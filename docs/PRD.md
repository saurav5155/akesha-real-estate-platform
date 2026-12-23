# AKESHA REAL ESTATE

## Product Requirements Document (PRD)

**Version:** 1.5 (Google backend migration addendum)
**Status:** Approved technology, media architecture and moderated owner submissions  
**Project:** Property Listing and Management Website  
**Business:** Akesha Real Estate  
**Business Location:** Patna, Bihar, India

> **Architecture update:** The approved Google backend migration replaces the Spring Boot/PostgreSQL runtime with Next.js server routes, Google Apps Script and private Google Sheets, while retaining ImageKit. This migration addendum supersedes the Spring/PostgreSQL hosting and API architecture described below. See [GOOGLE_BACKEND_SETUP.md](GOOGLE_BACKEND_SETUP.md). Keep the existing Spring Boot/PostgreSQL system until data migration and production verification are complete.

---

## 1. Project Overview

Akesha Real Estate requires a professional, responsive real estate website that allows customers to explore properties available for buying, selling, renting and advertising.

Customers should be able to browse properties by category, view photographs and videos, read property information and directly contact Akesha Real Estate through WhatsApp.

The website must include an admin dashboard through which the business can independently manage property listings, categories, photographs, videos, featured properties and customer information.

The business also wants to maintain customer contact information manually and organize customers according to their property interests.

Targeted WhatsApp messaging is a future requirement. Its implementation method will be decided later.

The first priority is to launch a basic homepage on the existing domain and progressively complete the remaining functionality.

## 2. Project Objectives

1. Develop a professional real estate website.
2. Display properties in separate categories.
3. Allow visitors to browse properties and view their details.
4. Support property photographs and videos.
5. Use CDN-based media delivery.
6. Optimize media for slower mobile networks.
7. Provide direct WhatsApp contact.
8. Display Instagram and Facebook links.
9. Provide an option for property owners to advertise or list properties.
10. Provide a secure admin dashboard.
11. Allow admin users to independently manage properties and categories.
12. Allow selected properties to appear on the homepage.
13. Maintain customer information manually.
14. Organize customers by property interests.
15. Keep the website responsive on desktop, tablet and mobile devices.

## 3. Final Technology Stack

### Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS
- Next.js App Router
- Axios or Fetch API

### Backend

- Java 21
- Spring Boot
- Spring Security
- Spring Data JPA
- Hibernate
- REST APIs
- Maven
- Bean Validation

### Database

- PostgreSQL

### Media Storage and CDN

- ImageKit Media Library
- ImageKit Image Optimization
- ImageKit Video Processing
- ImageKit Global CDN
- ImageKit URL Transformations
- ImageKit Secure Upload Authentication

### API Documentation and Testing

- Swagger / OpenAPI
- Postman
- JUnit
- Mockito

### Architecture

Use a modular monolithic architecture.

The Next.js application handles the customer website and admin dashboard.

Spring Boot handles business logic, authentication, database operations, property management, customer management and media authorization.

ImageKit handles media storage, image/video optimization and CDN delivery.

PostgreSQL stores property records and media metadata, not the original image and video files.

Do not create microservices.

Do not use Next.js API routes as a replacement for the Spring Boot business backend.

## 4. Application Modules

The application will have two main frontend areas:

1. Customer Website
2. Admin Dashboard

Both will use the same Next.js application with separate layouts, routes and access controls.

## 5. Customer Website Requirements

### 5.1 Homepage

The homepage should include:

- Akesha Real Estate logo and branding.
- Navigation menu.
- Featured properties.
- Property categories.
- Property browsing section.
- Buy/rent-related navigation or enquiry options.
- Property owner advertising/enquiry option.
- WhatsApp contact option.
- Instagram link.
- Facebook link.
- Footer with business contact information.

Selected properties must be displayed in a featured section.

When visitors click a featured property, they should be redirected to the corresponding property details page.

### 5.2 Initial Property Categories

Create these five initial categories:

1. Residential
2. Commercial
3. Flats / Apartments
4. Rental Properties
5. Warehouse

The admin must be able to:

- Add a new category.
- Edit an existing category.
- Remove a category.
- Assign properties to categories.
- View properties by category.

Categories must be database-driven, not hardcoded into frontend components.

Create the five initial categories using database seed data.

Before deleting a category containing properties, require reassignment or another explicit resolution.

### 5.3 Property Listing Page

When a visitor clicks a category, display properties belonging to that category.

Each property card should display:

- Property title.
- Category.
- Location.
- Price, if provided.
- Main photograph.
- Short description.
- View Details link.

### 5.4 Property Details Page

Each property details page should display:

- Property title.
- Property category.
- Location.
- Price, if available.
- Description.
- Property photographs.
- Property videos.
- WhatsApp contact option.

The page should have a responsive photograph gallery and a separate video section.

### 5.5 Property Owner Enquiry

The homepage must provide an option for property owners who want to:

- Sell their property.
- Rent out their property.
- Advertise their property.
- Submit property information to Akesha Real Estate.

The exact enquiry workflow will be finalized during UI planning.

Do not introduce owner accounts or owner dashboards without approval.

### 5.6 Owner Listing Request and Approval

- Visitors can submit a land, plot, shop or other property for sale, rent or lease.
- The submission captures owner name, mobile number, category, offer type, title, location, optional expected price and description.
- Submissions are stored as `PENDING` and are never displayed publicly while pending.
- Admin can review the details and approve or reject a request, with an optional review note.
- Approval creates a property record with the requested offer type. Admin remains responsible for completing the listing and adding photographs/videos.
- Rejected submissions remain available to admins for review history and are not published.
- No owner accounts, self-service dashboards or public uploads are introduced.

### 5.7 Social Media and Contact

Provide visible links for:

- WhatsApp.
- Instagram.
- Facebook.

These links must be accessible on desktop and mobile.

WhatsApp should open a conversation with the configured business number.

## 6. Admin Dashboard Requirements

### 6.1 Admin Authentication

Provide secure admin login.

Requirements:

- Admin login page.
- Protected admin routes.
- Secure password storage using BCrypt.
- Backend authorization using Spring Security.
- Proper logout functionality.
- Unauthorized users must not access admin APIs.

Do not implement public admin registration.

Initial admin accounts should be created through a secure setup process.

### 6.2 Admin Dashboard

Display useful information:

- Total properties.
- Total categories.
- Featured properties.
- Total customer records.
- Recent property updates.

Avoid unnecessary complex analytics in the first release.

### 6.3 Property Management

Admin must be able to:

- Add a property.
- View properties.
- Edit a property.
- Delete a property.
- Assign a property category.
- Upload photographs.
- Upload videos.
- Highlight a property.
- Remove a property from the featured section.
- Update property information.
- Update property availability.
- Set the offer type to sale, rent or lease.

### 6.4 Owner Listing Request Review

- Review pending owner submissions.
- Filter requests by pending, approved and rejected status.
- Approve a request to create a property record or reject it with an optional note.
- A request can only be decided once. Admin can finish property content and add media through normal property management.

### 6.5 Property Information Fields

| Field               | Requirement            |
| ------------------- | ---------------------- |
| Property title      | Required               |
| Property category   | Required               |
| Location            | Required               |
| Price               | Optional               |
| Description         | Property details       |
| Photographs         | Around 10 per property |
| Videos              | 2–3 per property       |
| Featured status     | Admin controlled       |
| Availability status | Admin managed          |
| Offer type          | Sale, rent or lease    |

### 6.6 Photograph Management

- Upload approximately 10 photographs per property.
- View uploaded photographs.
- Remove photographs.
- Replace photographs.
- Reorder photographs.
- Select a primary/cover photograph.
- Display photographs on property detail pages.
- Use optimized image variants for different screen sizes.

### 6.7 Video Management

- Upload 2–3 videos per property.
- View uploaded videos.
- Remove or replace videos.
- Display video thumbnails.
- Display videos on property detail pages.
- Validate video type and size.
- Use optimized video playback.
- Avoid automatically downloading videos when the property page first loads.

### 6.8 Featured Property Management

Admin must be able to:

1. Open a property.
2. Mark it as featured.
3. Display it on the homepage.
4. Remove its featured status.

The homepage should fetch featured properties dynamically from Spring Boot APIs.

## 7. Customer Management Module

Customer contact information will initially be entered manually by admin.

### 7.1 Customer Information

Suggested fields:

- Customer name.
- Mobile number.
- Interested property category.
- Preferred location, if known.
- Additional notes.

### 7.2 Customer Management

Admin should be able to:

- Add customer records.
- View customer records.
- Edit customer records.
- Delete customer records.
- Assign property interests.
- View customers by property interest.

### 7.3 Customer Interest Categories

Examples:

- Residential.
- Commercial.
- Flats / Apartments.
- Rental Properties.
- Warehouse.

A customer may be interested in more than one category.

Customer information must only be accessible to authorized admin users.

## 8. ImageKit Media Storage and CDN Architecture

### 8.1 Selected Provider

ImageKit is the approved initial media provider.

ImageKit will handle:

- Original media storage in its Media Library.
- Image transformations.
- Automatic image format optimization.
- Video processing and delivery.
- CDN caching.
- Media URL delivery.

The application must not depend on local server disk storage for permanent property photographs or videos.

### 8.2 Media Architecture

**Admin Upload Flow**

1. Admin selects a property in the Next.js dashboard.
2. Admin selects photographs or videos.
3. Next.js requests upload authorization from Spring Boot.
4. Spring Boot verifies admin authentication and authorization.
5. Spring Boot generates short-lived ImageKit upload authentication parameters.
6. Next.js uploads media directly to ImageKit using the authorized parameters.
7. ImageKit returns the uploaded asset details.
8. Next.js sends the returned asset information to Spring Boot.
9. Spring Boot verifies the asset and property association.
10. Spring Boot saves media metadata in PostgreSQL.
11. The media becomes available to the customer website.

Large media files should not unnecessarily pass through the Spring Boot application server.

### 8.3 Image Storage

Store original property photographs in ImageKit.

ImageKit should provide optimized versions for:

- Homepage featured cards.
- Property listing cards.
- Property detail galleries.
- Mobile screens.
- Desktop screens.

Use responsive widths and appropriate quality settings.

Prefer automatic format negotiation, including AVIF and WebP where supported.

Do not store multiple original copies solely to support different display sizes. Use URL transformations to generate optimized variants.

### 8.4 Video Storage and Delivery

Store property videos in ImageKit.

Requirements:

- Support 2–3 videos per property.
- Generate or store video thumbnails.
- Use optimized video delivery.
- Use adaptive bitrate streaming when available.
- Use HTML5-compatible video playback.
- Disable autoplay.
- Use `preload="none"` or metadata-only loading.
- Load the actual video only when the customer requests playback.
- Ensure mobile and desktop compatibility.

Adaptive streaming should be used to allow playback quality to adjust to changing network conditions where supported.

### 8.5 Media Folder Structure

Use a consistent folder organization within ImageKit.

Suggested structure:

/akesha-real-estate/properties/{propertyId}/images/

/akesha-real-estate/properties/{propertyId}/videos/

/akesha-real-estate/properties/{propertyId}/thumbnails/

Use unique file names and avoid overwriting existing assets accidentally.

### 8.6 CDN Delivery

All public property images and public property videos should be delivered through ImageKit CDN URLs.

The customer website should not serve original media through the Spring Boot server.

ImageKit CDN delivery should be used for:

- Featured property images.
- Property listing thumbnails.
- Property detail photographs.
- Property videos.
- Video posters/thumbnails.

### 8.7 Image Optimization

Implement:

- Automatic format optimization.
- Responsive image dimensions.
- Appropriate quality settings.
- Lazy loading.
- Thumbnail generation.
- Proper aspect ratios.
- Image placeholders while loading.
- Fallback images when media cannot be loaded.

Do not request full-resolution images for small listing cards.

Use Next.js Image components or the supported ImageKit integration with appropriate remote image configuration.

### 8.8 Video Optimization

Implement:

- Video thumbnails.
- Adaptive bitrate streaming when supported.
- Deferred video loading.
- No autoplay.
- Appropriate player controls.
- Loading and error states.
- Responsive video dimensions.

A video thumbnail should appear before playback.

### 8.9 CDN and Browser Caching

Use ImageKit's global CDN and browser caching.

Requirements:

- Keep stable URLs for unchanged media.
- Use versioned asset URLs when replacing media.
- Use long-lived caching for immutable media URLs.
- Avoid generating a different URL for the same asset on every request.
- Use provider cache purge only when necessary.
- Verify cache behavior before production release.

Do not depend on frequent cache purging to update replaced photographs. Prefer a new versioned asset or URL.

### 8.10 ImageKit Upload Security

The private ImageKit API key must never be exposed in:

- Next.js browser code.
- Public environment variables.
- Browser network responses.
- Git repositories.
- Client-side JavaScript bundles.

Store the private API key only in backend environment variables or an approved secrets manager.

The public API key may be returned to the browser where required by ImageKit's upload SDK.

The upload authentication endpoint must:

1. Require an authenticated admin.
2. Verify the admin has upload permission.
3. Generate unique upload tokens.
4. Generate short-lived signatures.
5. Use an expiry no more than one hour in the future.
6. Return only the required upload authentication information.
7. Reject unauthenticated requests.

### 8.11 Upload Validation

Apply validation in both frontend and backend workflows.

Initial application limits:

**Photographs**

- Maximum approximately 10 images per property.
- Validate allowed image MIME types.
- Reject unsupported formats.
- Enforce the configured image file-size limit.

**Videos**

- Maximum 2–3 videos per property.
- Validate allowed video MIME types.
- Enforce the configured video file-size limit.
- Use the provider's current plan upload-size limits.

Client-side validation is for user experience only and must not be treated as a security boundary.

After upload, Spring Boot must verify the uploaded asset through the authenticated ImageKit API before registering it against a property.

The backend must verify:

- Asset ID or file ID.
- Asset path.
- Media type.
- File size.
- MIME type.
- Property association.
- Expected upload folder.

Reject unexpected files and prevent unauthorized asset associations.

Handle incomplete uploads and unregistered assets through cleanup procedures.

### 8.12 Media Deletion and Replacement

When admin deletes a property image or video:

1. Remove the corresponding media record from the application.
2. Request deletion of the asset from ImageKit through the backend.
3. Handle failed deletion requests.
4. Record errors for later retry.
5. Avoid leaving unnecessary orphaned assets.

When media is replaced, prefer uploading a new asset and updating the database reference after successful verification.

Avoid overwriting a cached asset URL without versioning.

### 8.13 Media Abstraction

Create a backend media service abstraction.

Suggested interface:

MediaStorageService

Operations:

- generateUploadAuthorization()
- verifyUploadedAsset()
- registerMedia()
- deleteMedia()
- getMediaDetails()
- generateDeliveryUrl()

The first implementation will use ImageKit.

Keep provider-specific logic inside the ImageKit adapter so that future migration to another provider does not require rewriting property management.

## 9. ImageKit Cost and Usage Limits

Start with ImageKit's Forever Free plan for development and initial launch.

The currently published allowances are:

| Resource            |        Free allowance |
| ------------------- | --------------------: |
| Media storage       |                  3 GB |
| CDN bandwidth       |           20 GB/month |
| Video processing    | 500 video units/month |
| Video upload size   |           100 MB/file |
| User seats          |                     2 |
| Custom media domain |          Not included |

The free plan has fixed limits.

Important behaviour:

- New uploads can stop when storage limits are reached.
- New video processing can stop when processing limits are reached.
- Media delivery can stop when bandwidth limits are reached.
- Limits reset according to the provider's billing cycle.
- Free-plan usage must be monitored.

500 video processing units currently correspond approximately to 500 seconds of SD video or 250 seconds of HD video processing.

Repeated video playback does not consume processing units again, but does consume bandwidth.

Do not promise unlimited media delivery on the free plan.

### Usage Monitoring

The admin/developer must monitor:

- Storage consumption.
- Monthly bandwidth.
- Video processing units.
- Upload failures.
- Media delivery errors.

Before reaching a plan limit:

1. Review usage.
2. Identify large files or unnecessary media.
3. Optimize existing content.
4. Estimate future usage.
5. Upgrade the ImageKit plan if required.

### Upgrade Considerations

The currently listed Lite plan starts at $9/month, with 40 GB included bandwidth, 10 GB storage and overage charges for bandwidth and storage.

The Pro plan currently starts at $89/month.

Pricing can change. Verify the current provider pricing before upgrading or committing to recurring costs.

The free plan does not include a custom media domain. Use the standard ImageKit CDN URL initially. A custom media domain can be evaluated if a suitable paid plan is selected.

## 10. WhatsApp Integration

### 10.1 Direct WhatsApp Contact

The website must provide a direct WhatsApp contact option.

Customers should be able to contact Akesha Real Estate from:

- Homepage.
- Property details pages.
- Property owner enquiry section, where appropriate.

### 10.2 Targeted WhatsApp Messaging

The client wants to communicate new property information to relevant customers.

Example:

1. A warehouse property becomes available.
2. Admin adds the warehouse property.
3. Admin identifies customers interested in warehouses.
4. Admin wants to send property information to those customers.

The client has not finalized the implementation method.

Direct WhatsApp contact links are included in the first release.

Automatic bulk WhatsApp messaging is not included until the client approves its method, account requirements and costs.

## 11. Payment Requirements

Online payments are not required.

The client explicitly confirmed:

- No payment gateway.
- No online property payments.
- No online property purchase or booking process.

Property transactions will be handled through direct communication and physical interaction.

## 12. Domain and Hosting

The domain has already been purchased.

The project owner will control:

- Domain account.
- Hosting account.
- Hosting configuration.
- Deployment access.
- Website ownership.

The development process must use the project owner's authorized domain and hosting access.

Before deployment:

1. Verify domain access.
2. Verify hosting access.
3. Confirm DNS configuration.
4. Configure SSL.
5. Configure production environment variables.
6. Deploy the application.
7. Test the live website.

Never store hosting passwords, database passwords or API keys in source code or Git.

## 13. SEO and Performance

- Unique page titles and meta descriptions.
- SEO-friendly property URLs.
- Server-rendered or statically generated public pages where appropriate.
- Dynamic metadata for property details.
- Sitemap.
- Robots.txt.
- Optimized images.
- Lazy loading.
- Responsive layouts.
- CDN media delivery.
- Browser caching.
- Optimized video loading.

Use Next.js capabilities for public page rendering and SEO.

## 14. Security Requirements

- Secure admin authentication.
- BCrypt password hashing.
- Spring Security authorization.
- Input validation.
- File upload validation.
- Protection of customer information.
- Environment-based configuration.
- No credentials committed to Git.
- Restrict admin APIs to authorized users.
- Configure CORS for the approved frontend origin.
- Use HTTPS in production.
- Secure ImageKit upload authorization.
- Verify uploaded media before database registration.

## 15. Initial Database Entities

Suggested entities:

1. Admin
2. Property
3. PropertyCategory
4. PropertyImage
5. PropertyVideo
6. Customer
7. CustomerInterest
8. Enquiry
9. WebsiteSetting

### Media Entity Metadata

PropertyImage should include:

- ID.
- Property ID.
- ImageKit file ID.
- ImageKit asset path.
- ImageKit delivery URL or URL endpoint/path.
- File name.
- MIME type.
- File size.
- Width.
- Height.
- Is primary image.
- Display order.
- Created date.

PropertyVideo should include:

- ID.
- Property ID.
- ImageKit file ID.
- ImageKit asset path.
- ImageKit delivery URL or URL endpoint/path.
- File name.
- MIME type.
- File size.
- Duration, if available.
- Width and height, if available.
- Thumbnail URL or thumbnail transformation reference.
- Display order.
- Created date.

Do not store the original binary media in PostgreSQL.

Avoid storing redundant values that can be reliably derived from other metadata.

### Main Relationships

- One category can contain multiple properties.
- One property can contain multiple photographs.
- One property can contain 2–3 videos.
- One customer can have multiple property interests.
- One property can receive multiple enquiries.

Use appropriate foreign keys, constraints and indexes.

Use database migrations to manage schema changes.

## 16. Recommended Application Structure

### Frontend

Next.js App Router:

- Public homepage.
- Public category pages.
- Public property listing pages.
- Public property details pages.
- Property owner enquiry page or section.
- Admin login.
- Admin dashboard.
- Admin property management.
- Admin category management.
- Admin customer management.

Suggested routes:

- /
- /properties
- /category/[slug]
- /property/[slug]
- /contact
- /admin/login
- /admin/dashboard
- /admin/properties
- /admin/properties/new
- /admin/categories
- /admin/customers

### Backend

Spring Boot modules:

- Authentication
- Admin
- Property
- Category
- Media
- Customer
- Enquiry
- Website Settings

Use:

- Controller
- Service
- Repository
- Entity
- DTO
- Mapper
- Exception handling
- Validation

## 17. Development Phases

### Phase 1 – Foundation and Homepage

- Project setup.
- Next.js frontend.
- Spring Boot backend.
- PostgreSQL connection.
- Initial homepage UI.
- Company branding.
- Initial category sections.
- WhatsApp and social links.
- Initial domain deployment preparation.

### Phase 2 – Property Website

- Property categories.
- Property listing pages.
- Property details pages.
- ImageKit integration.
- Photograph uploads.
- Video uploads.
- Featured properties.
- Responsive media galleries.

### Phase 3 – Admin Dashboard

- Admin authentication.
- Dashboard.
- Property CRUD.
- Category CRUD.
- Media management.
- Featured property management.

### Phase 4 – Customer Management

- Manual customer creation.
- Customer listing.
- Customer editing and deletion.
- Customer interest management.

### Phase 5 – Testing and Deployment

- Backend testing.
- Frontend testing.
- API integration testing.
- Mobile responsiveness.
- Media upload security.
- CDN delivery verification.
- Cache verification.
- Usage monitoring.
- Production configuration.
- Domain deployment.
- SSL verification.

### Phase 6 – Future WhatsApp Enhancement

To be planned after client approval.

## 18. Scope Exclusions

Not included in the initial release:

- Online payment gateway.
- Online property booking.
- Online property purchasing.
- Customer login.
- Customer dashboard.
- Owner registration.
- Agent registration.
- Automatic bulk WhatsApp messaging.
- Excel/CSV customer import.
- Mobile application.
- Advanced analytics.
- AI property recommendations.
- Virtual property tours.

Any additional functionality requires approval and separate scope estimation.

## 19. Acceptance Criteria

The initial release is accepted when:

1. The homepage is accessible through the configured domain.
2. The website displays Akesha Real Estate branding.
3. Five initial categories are available.
4. Admin can add, edit and remove categories.
5. Customers can browse properties by category.
6. Customers can view property details.
7. Property photographs display correctly.
8. Admin can upload approximately 10 photographs per property.
9. Admin can upload 2–3 videos per property.
10. Admin can add, edit and delete properties.
11. Admin can highlight properties on the homepage.
12. Admin can log in securely.
13. WhatsApp contact works correctly.
14. Instagram and Facebook links work.
15. Property owners can find an enquiry/contact option.
16. Admin can enter customer information manually.
17. Admin can manage customer interests.
18. Media is delivered through ImageKit CDN.
19. Image transformations and responsive delivery work correctly.
20. Videos display thumbnails and do not autoplay.
21. Secure upload authorization is implemented.
22. Private ImageKit credentials are never exposed to the browser.
23. Media metadata is saved in PostgreSQL.
24. The website works on desktop, tablet and mobile.
25. Media usage limits are documented and monitored.
26. The application is deployed using the project owner's authorized domain and hosting access.

## 20. Final Project Scope

Akesha Real Estate will have a responsive Next.js website connected to a Java Spring Boot backend and PostgreSQL database.

The website will initially provide five property categories: Residential, Commercial, Flats/Apartments, Rental Properties and Warehouse.

Admin users can add or remove categories, manage property information, upload approximately 10 photographs and 2–3 videos per property, and highlight selected properties on the homepage.

ImageKit will provide media storage, optimization, video processing and CDN delivery.

Property media will be uploaded through secure admin-authorized workflows. PostgreSQL will store media metadata and ImageKit asset references.

Customers can explore properties and contact the business directly through WhatsApp.

Property owners can find an option to contact Akesha Real Estate about selling, renting or advertising their properties.

The admin can manually maintain customer information and organize customers according to their property interests.

The targeted WhatsApp messaging method will be decided later.

No online payment gateway is required.

The project owner controls the domain and hosting.

The first priority is to launch the basic homepage and progressively complete the remaining modules.
