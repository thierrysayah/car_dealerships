# **Used-Car Marketplace for Lebanon — Codex Build Prompt** 

## **Role** 

You are a senior full-stack engineer and product architect. 

Build a production-ready MVP for a used-car marketplace focused initially on Lebanon. 

The platform must support: 

1. Car dealerships 

2. Individual car owners selling their personal vehicles 

3. Buyers browsing and contacting sellers 

4. Dealerships sourcing vehicles directly from private sellers 

5. Platform administrators and moderators 

6. Platform administrators managing inventory on behalf of dealerships 

The result must be a working, coherent application, not just a visual prototype. 

# **1. Product Overview** 

The product combines: 

- A public used-car marketplace 

- Branded online storefronts for dealerships 

- Dealer inventory-management tools 

- Admin-managed inventory for dealerships 

- Paid vehicle listings for private sellers 

- Dealer access to privately listed vehicles 

- Dealer purchase offers to private sellers 

- WhatsApp and phone enquiries 

- Listing payments 

- Listing moderation 

- Configurable dealership publishing policies 

- Automatic listing expiration 

- Admin management tools 

## **Private-seller model** 

An individual seller can: 

1. Create an account 

2. Create a vehicle advertisement 

3. Upload vehicle photos 

4. Enter vehicle details 

1 

5. Select a listing package 

6. Pay the listing fee 

7. Submit the listing for moderation 

8. Publish the listing after approval 

The initial standard private listing should cost approximately **USD 5** and remain active for approximately **30 days** . 

The listing fee and duration must be configurable from the database and admin dashboard. 

Do not hard-code the USD 5 fee in the application. 

## **Dealer inventory model** 

A dealership can: 

- Create a branded public storefront 

- Add vehicles to its inventory 

- Edit existing inventory 

- Upload and manage vehicle images 

- Assign vehicles to branches 

- Publish or submit vehicles for moderation 

- Mark vehicles as reserved 

- Mark vehicles as sold 

- Archive vehicles 

- Track buyer enquiries 

- Browse privately listed vehicles 

- Make offers to private sellers 

Platform administrators must also be able to create and manage vehicles on behalf of a dealership without impersonating or logging in as a dealership user. 

## **Dealer listing publication policy** 

Each dealership must have its own configurable listing-publication policy. 

The policy controls whether vehicles created by dealership staff or platform administrators can be published immediately or require moderation. 

Supported policy values: 

```
direct_publish
moderate_dealer_submissions
moderate_all_inventory
```

Policy behavior: 

2 

### **<mark>`direct_publish`</mark>** 

- Authorized dealership users may publish listings immediately. 

- Platform administrators may publish listings immediately. 

- Listings do not require moderation unless manually flagged or suspended. 

- 

- <mark>`moderation_status`</mark> should normally be <mark>`not_required` .</mark> 

### **<mark>`moderate_dealer_submissions`</mark>** 

- Listings created or edited by dealership users must be submitted for platform moderation. • Platform administrators may publish listings immediately. 

- Platform administrators may also choose to submit a listing for review. 

- Dealer-submitted listings use <mark>`moderation_status = pending` .</mark> 

- Admin-published listings may use <mark>`moderation_status = approved`</mark> or <mark>`not_required` ,</mark> according to the implementation. 

### **<mark>`moderate_all_inventory`</mark>** 

- Listings created by dealership users require moderation. 

- Listings created by platform administrators also require moderation by default. 

- A platform administrator may use an explicit privileged override to publish immediately. • Any privileged override must require confirmation and create an audit-log record. 

- The audit log must include the reason for the override. 

The publication policy must be configurable separately for each dealership from the admin dashboard. 

Changing the policy must affect future publication actions. 

Do not silently change the state of existing listings when the policy changes. 

## **Dealer sourcing model** 

Verified dealerships can browse vehicles listed by private sellers. 

A dealership may: 

- Contact the private seller • Submit a purchase offer • Withdraw an active offer 

- Track the status of its offers 

- 

Private sellers may: 

- View offers from dealerships • Accept an offer • Reject an offer 

- Contact the dealership 

Dealer offers are non-binding expressions of interest. 

3 

The platform does not complete vehicle ownership transfers or process the actual vehicle sale during the MVP. 

# **2. Core Business Model** 

The platform should support two revenue streams. 

## **Dealership revenue** 

Dealerships use the platform through a subscription or commercial plan. 

Their plan may include: 

- A branded storefront 

- Inventory management 

- Lead tracking 

- Marketplace exposure 

- Dealer analytics 

- Access to private-seller inventory 

- Ability to make offers to private sellers 

- Admin-assisted inventory management 

Dealer subscription billing may be implemented later, but the database and architecture should support it. 

## **Private-seller revenue** 

Private sellers pay per vehicle advertisement. 

Initial example package: 

|Field|Value|
|---|---|
|Package|Standard private listing|
|Price|USD 5|
|Duration|30 days|
|Image limit|20 images|
|Placement|Standard marketplace placement|



Additional future packages may include: 

- Featured listing 

- Homepage placement 

- Longer listing duration 

- Listing renewal 

- Urgent-sale badge 

4 

• Social-media promotion 

# **3. Technology Stack** 

Use the following stack unless there is a strong technical reason not to. 

## **Application** 

- Next.js with App Router • React • TypeScript • Tailwind CSS • shadcn/ui • React Hook Form • Zod 

## **Backend and database** 

- Supabase PostgreSQL • Supabase Auth • Supabase Row Level Security • Supabase migrations • Next.js Route Handlers • Server Actions where appropriate 

## **Infrastructure** 

- Vercel • Cloudinary • Resend • PostHog • Sentry 

## **Payments** 

Create a provider-independent payment architecture. 

Stripe may be used as the initial development implementation, but the application must support replacing Stripe with a Lebanese or regional payment gateway later. 

Do not tightly couple listing logic to Stripe. 

## **Architecture principles** 

- Use a modular monolith • Use one application 

- Use one PostgreSQL database 

5 

- Do not use microservices 

- Do not use MongoDB 

- Do not build a native mobile application 

- Use Server Components by default 

- Use Client Components only when interactivity requires them 

- Do not place business logic directly inside UI components 

# **4. High-Level Architecture** 

The application must contain: 

- Public marketplace 

- Public vehicle pages 

- Public dealership pages 

- Authentication 

- Private-seller dashboard 

- Dealer dashboard 

- Admin dashboard 

- Dealer inventory creation 

- Admin-managed dealer inventory 

- Per-dealership publication policies 

- Listing creation 

- Image uploads 

- Payment processing 

- Payment webhooks 

- Listing moderation • Dealer offers 

- Lead tracking • WhatsApp enquiries 

- Listing expiration • Email notifications 

- Product analytics • Error monitoring 

All dealerships must use the same application and database. 

Do not create a separate application or database for each dealership. 

Every dealer-owned record must be scoped by <mark>`dealer_id` .</mark> 

Use Supabase Row Level Security to prevent dealerships from accessing each other’s private records. 

# **5. User Roles** 

Support the following platform roles: 

- <mark>`guest`</mark> 

6 

- <mark>`private_seller`</mark> 

- <mark>`dealer_member`</mark> 

- • <mark>`dealer_admin`</mark> • <mark>`platform_moderator`</mark> • <mark>`platform_admin`</mark> 

A user may belong to multiple dealerships in the future. 

Do not store only one <mark>`dealer_id`</mark> directly on the user profile. 

Use a membership table. 

## **Dealer membership roles** 

- <mark>`owner`</mark> 

- • <mark>`admin`</mark> • <mark>`editor`</mark> 

- <mark>`viewer`</mark> 

## **Guest permissions** 

Guests can: 

- Browse active public listings • Search and filter vehicles • View dealership pages • View vehicle pages • Click WhatsApp buttons • Click phone buttons • Register • Log in 

## **Private-seller permissions** 

Private sellers can: 

- Create vehicle drafts • Edit their own drafts • Upload images • Select a listing package • Pay a listing fee • Submit listings for moderation • View listing status • Respond to moderation requests • Mark vehicles as sold • Renew expired listings • View enquiries • View dealer offers • Accept offers • Reject offers 

7 

- Manage their profile 

## **Dealer editor permissions** 

Dealer editors can: 

- Add dealership vehicles 

- Edit dealership vehicles 

- Upload images 

- Assign vehicles to branches 

- Publish inventory when allowed by the dealership policy 

- Submit inventory for moderation when required 

- Mark vehicles as reserved 

- Mark vehicles as sold 

- Archive listings 

- View leads 

## **Dealer admin permissions** 

Dealer admins can: 

- Perform all dealer-editor actions 

- Manage dealership profile 

- Manage branches 

- Manage team members 

- View the dealership publication policy 

- View analytics 

- Browse private-seller listings 

- Make offers to private sellers 

- Manage dealership settings 

Dealer admins must not be able to change the dealership publication policy unless platform administrators explicitly grant that capability. 

The default implementation should restrict publication-policy changes to platform administrators. 

## **Platform moderator permissions** 

Moderators can: 

- Review private listings 

- Review dealership listings when moderation is required 

- Approve listings 

- Reject listings 

- Request changes 

- Suspend listings 

- Review reports 

- Moderate descriptions 

- Moderate images 

- Manage dealership inventory only when explicitly granted an inventory-management permission 

8 

## **Platform admin permissions** 

Platform admins can: 

- Manage users 

- Manage dealerships 

- Manage dealership publication policies 

- Manage dealership inventory directly 

- Add vehicles on behalf of dealerships 

- Edit vehicles on behalf of dealerships 

- Assign vehicles to dealership branches 

- Publish or submit vehicles according to the dealership policy 

- Use a privileged publication override when permitted 

- Manage subscriptions 

- Manage listing packages 

- Manage payments 

- Manage refunds 

- Manage settings 

- Manage moderators • View audit logs 

- Access platform analytics 

# **6. Database Requirements** 

Use PostgreSQL. 

Use UUID primary keys. 

Add <mark>`created_at`</mark> and <mark>`updated_at`</mark> timestamps where relevant. 

Use soft deletion where appropriate. 

Create proper foreign keys, indexes, checks, and unique constraints. 

# **7. Database Schema** 

## **7.1** **<mark>`profiles`</mark>** 

Fields: 

```
id
auth_user_id
full_name
email
phone
```

9 

```
whatsapp_number
avatar_url
preferred_language
country_code
city
is_verified
created_at
updated_at
```

Requirements: 

- <mark>`auth_user_id`</mark> must reference Supabase Auth. 

- A profile should be created after registration. 

- 

- Avoid duplicating sensitive authentication information. 

## **7.2** **<mark>`dealers`</mark>** 

Fields: 

```
id
name
slug
legal_name
description
logo_url
cover_image_url
phone
whatsapp_number
email
website_url
country_code
city
address
latitude
longitude
subscription_plan
subscription_status
verification_status
listing_publication_policy
is_featured
status
created_at
updated_at
```

Dealer status values: 

10 

```
pending
active
suspended
archived
```

Verification status values: 

```
unverified
pending
verified
rejected
```

Listing-publication policy values: 

```
direct_publish
moderate_dealer_submissions
moderate_all_inventory
```

Requirements: 

- The dealer slug must be unique. 

- The listing-publication policy must default to a safe configurable value. 

- 

- The recommended default is <mark>`moderate_dealer_submissions` .</mark> 

- Only platform administrators may change this policy by default. 

- Every policy change must be recorded in <mark>`audit_logs` .</mark> 

## **7.3** **<mark>`dealer_members`</mark>** 

Fields: 

```
id
dealer_id
profile_id
role
status
invited_by
invited_at
accepted_at
created_at
```

Dealer roles: 

```
owner
admin
```

11 

```
editor
viewer
```

Prevent duplicate membership records for the same dealer and profile. 

## **7.4** **<mark>`branches`</mark>** 

Fields: 

```
id
dealer_id
name
phone
whatsapp_number
email
city
address
latitude
longitude
is_primary
status
created_at
updated_at
```

A dealership may have multiple branches. 

## **7.5** **<mark>`vehicle_makes`</mark>** 

Fields: 

```
id
name
slug
is_active
sort_order
```

## **7.6** **<mark>`vehicle_models`</mark>** 

Fields: 

```
id
make_id
```

12 

```
name
slug
is_active
sort_order
```

Models must belong to a make. 

## **7.7** **<mark>`vehicles`</mark>** 

Use one table for both dealership listings and private-seller listings. 

Fields: 

```
id
listing_reference
seller_type
dealer_id
seller_profile_id
branch_id
make_id
model_id
trim
year
price_minor
currency
negotiable
mileage
mileage_unit
transmission
fuel_type
body_type
drivetrain
engine_size
cylinders
exterior_color
interior_color
condition
ownership_status
number_of_owners
accident_history
service_history
registration_location
plate_number
vin
description
status
moderation_status
payment_status
```

13 

```
featured_status
created_by_profile_id
last_modified_by_profile_id
creation_source
publication_source
published_by_profile_id
published_at
expires_at
reserved_at
sold_at
rejected_reason
moderation_notes
publication_override_reason
created_at
updated_at
deleted_at
```

Seller type values: 

```
dealer
private
```

Vehicle status values: 

```
draft
pending_payment
payment_processing
pending_review
changes_requested
active
reserved
sold
expired
rejected
suspended
archived
```

Moderation status values: 

```
not_required
pending
approved
changes_requested
rejected
suspended
```

Payment status values: 

14 

```
not_required
unpaid
pending
paid
failed
refunded
partially_refunded
```

Featured status values: 

```
standard
featured
premium
```

#### Creation-source values: 

```
private_seller
dealer_user
platform_admin
platform_moderator
import
```

Publication-source values: 

```
dealer_direct
admin_direct
moderation_approval
admin_override
```

Rules: 

- A private listing must have <mark>`seller_profile_id` .</mark> 

- A private listing must not have <mark>`dealer_id` .</mark> 

- A dealer listing must have <mark>`dealer_id` .</mark> 

- A dealer listing should not require a private-seller payment. 

- Add database constraints for these rules where practical. 

- <mark>`listing_reference`</mark> must be unique and human-readable. 

- VIN and plate number must not be publicly exposed by default. 

- <mark>`created_by_profile_id`</mark> must identify the user who created the listing. 

- 

- <mark>`last_modified_by_profile_id`</mark> should identify the most recent authenticated editor. 

- <mark>`published_by_profile_id`</mark> should identify the person who directly published or approved 

- the listing. 

- <mark>`creation_source`</mark> must distinguish dealer-created and admin-created inventory. 

- 

- <mark>`publication_source`</mark> must record how the listing became public. 

- <mark>`publication_override_reason`</mark> is required when an admin override is used under <mark>`moderate_all_inventory` .</mark> 

15 

• Dealer-owned vehicles created by admins must still use <mark>`seller_type = dealer` .</mark> • Admin-created dealer inventory must not be treated as private-seller inventory. 

## **7.8** **<mark>`vehicle_images`</mark>** 

Fields: 

```
id
vehicle_id
cloudinary_public_id
image_url
thumbnail_url
width
height
format
file_size
alt_text
display_order
is_primary
moderation_status
created_at
```

Requirements: 

- Allow multiple images. 

- Make the image limit configurable. 

- Default maximum: 20 images. 

- Only one image may be the primary image. 

- Users may only manage images attached to vehicles they own or manage. 

- Platform admins may manage images for any dealership listing. 

- Authorized moderators may manage images when their permissions allow it. 

## **7.9** **<mark>`listing_packages`</mark>** 

Fields: 

```
id
name
slug
description
seller_type
price_minor
currency
duration_days
image_limit
includes_featured_placement
```

16 

```
is_active
created_at
updated_at
```

Seed a package such as: 

```
Name: Standard private listing
Price: USD 5
Duration: 30 days
Images: Up to 20
Featured placement: No
```

Do not hard-code this package in the frontend. 

## **7.10** **<mark>`payments`</mark>** 

Fields: 

```
id
profile_id
vehicle_id
dealer_id
listing_package_id
provider
provider_payment_id
provider_session_id
type
amount_minor
currency
status
metadata_json
paid_at
failed_at
refunded_at
created_at
updated_at
```

Payment types: 

```
private_listing
listing_renewal
featured_listing
dealer_subscription
other
```

17 

Payment statuses: 

```
created
pending
succeeded
failed
cancelled
refunded
partially_refunded
```

Use integer minor units for money. 

Never use floating-point values for payment calculations. 

## **7.11** **<mark>`dealer_offers`</mark>** 

Fields: 

```
id
vehicle_id
dealer_id
submitted_by_profile_id
amount_minor
currency
message
status
expires_at
accepted_at
rejected_at
withdrawn_at
created_at
updated_at
```

Offer statuses: 

```
active
accepted
rejected
expired
withdrawn
```

Rules: 

- Only active, verified dealerships may submit offers. • Offers may only be made on active private listings. • Dealers must not see competing dealers’ offers. 

18 

- Private sellers may see all valid offers made on their vehicle. • The offer currency should match the listing currency in the MVP. • Accepting an offer does not complete the vehicle sale. • Accepting an offer does not automatically mark the vehicle as sold. 

## **7.12** **<mark>`leads`</mark>** 

Fields: 

```
id
vehicle_id
dealer_id
private_seller_profile_id
buyer_profile_id
buyer_name
buyer_phone
buyer_email
message
source
channel
status
created_at
updated_at
```

Lead sources: 

```
marketplace
dealer_storefront
featured_listing
direct_link
search
social
```

Lead channels: 

```
whatsapp
phone
form
email
```

Lead statuses: 

```
new
contacted
qualified
```

19 

```
closed
spam
```

## **7.13** **<mark>`favorites`</mark>** 

Fields: 

```
id
profile_id
vehicle_id
created_at
```

Add a unique constraint on: 

```
profile_id
vehicle_id
```

## **7.14** **<mark>`saved_searches`</mark>** 

Fields: 

```
id
profile_id
name
filters_json
email_notifications_enabled
created_at
updated_at
```

Saved-search notifications do not need to be active in the first MVP. 

## **7.15** **<mark>`reports`</mark>** 

Fields: 

```
id
vehicle_id
reported_by_profile_id
reason
details
status
```

20 

```
reviewed_by_profile_id
reviewed_at
created_at
```

Report statuses: 

```
open
reviewing
resolved
dismissed
```

## **7.16** **<mark>`audit_logs`</mark>** 

Fields: 

```
id
actor_profile_id
entity_type
entity_id
action
before_json
after_json
reason
ip_address
user_agent
created_at
```

Record important: 

- Admin changes 

- Moderation actions 

- Payment changes • Dealer verification actions 

- Listing suspensions 

- Refunds 

- Dealership publication-policy changes 

- Admin-created dealer inventory 

- Admin edits to dealer inventory 

- Admin publication overrides 

- Branch reassignment 

- Listing ownership or dealer assignment changes 

For a publication override, record: 

- Dealership 

- Vehicle 

21 

- Previous status 

- New status 

- Administrator • Reason • Timestamp 

## **7.17** **<mark>`platform_settings`</mark>** 

Fields: 

```
id
key
value_json
updated_by
updated_at
```

Use this table for: 

- Default listing duration 

- Image limits • Offer expiration duration 

- Listing moderation rules 

- Available currencies 

- Private-listing pricing 

- Expiration warning periods 

- Seller contact visibility 

- Default dealership publication policy 

- Whether admin publication overrides are permitted 

- Whether override reasons are mandatory 

# **8. Authentication** 

Use Supabase Auth. 

Support: 

- Email and password 

- Magic-link authentication • Google login, if straightforward 

Phone authentication is optional. 

The application must not depend on phone authentication. 

22 

Requirements: 

- Create a profile after user registration. 

- Protect private routes. 

- Use server-side authorization. 

- Use Supabase Row Level Security. 

- Do not rely only on hiding frontend elements. 

- Validate ownership before modifying any record. 

- Allow platform administrators to manage dealer inventory without impersonating dealership users. 

# **9. Public Marketplace** 

Create the route: 

```
/cars
```

The marketplace should support: 

- Grid view 

- List view 

- Search 

- Sorting 

- Filtering 

- Pagination or infinite loading 

- Mobile filter drawer 

- Desktop filter sidebar 

- Loading states 

- Empty states 

- Error states 

## **Filters** 

Support: 

- Seller type 

- Make 

- Model 

- Year range 

- Price range 

- Currency 

- Mileage range 

- Transmission 

- Fuel type 

- Body type 

- Condition 

- City 

23 

- Dealer • Featured status 

## **Sorting** 

Support: 

- Newest • Price low to high • Price high to low • Newest model year 

- Lowest mileage 

Only show listings that satisfy the public-visibility rules. 

Normally, a listing must have: 

```
status = active
```

And: 

```
moderation_status = approved
```

Or: 

```
moderation_status = not_required
```

Do not show: 

- Draft listings • Unpaid private listings • Rejected listings • Suspended listings • Expired listings 

- Archived listings 

Sold vehicles may remain accessible by direct URL with a clear sold badge, but they should not normally appear in search results. 

# **10. Vehicle Details Page** 

Create a route similar to: 

```
/cars/[listingReference]-[slug]
```

24 

#### Display: 

- Vehicle image gallery • Primary image • Vehicle title • Price • Negotiable badge • Year • Mileage • Transmission • Fuel type • Body type • Condition • Exterior color • Interior color • Drivetrain • Engine details • Location • Seller type • Seller information • Dealer verification badge • Description • Listing reference • Publication date • Share button • Favorite button • Report button • WhatsApp button • Phone button • Dealer-offer section 

## **WhatsApp enquiry** 

Generate a prefilled message such as: 

```
Hello, I am interested in the 2021 Toyota Prado listed for USD 37,000.
Is it still available?
Listing: [URL]
```

Use a normal WhatsApp deep link. 

Do not require the WhatsApp Business API for the MVP. 

25 

## **Mobile actions** 

Use a sticky mobile action bar containing: 

- WhatsApp 

- Call 

- Make offer, when the current user is an eligible dealer 

# **11. Dealer Storefronts** 

Create routes: 

```
/dealers
/dealers/[slug]
```

Each dealer page should include: 

- Dealer logo • Cover image • Dealer name • Verified badge • Description • Phone • WhatsApp number • Email • Website • City • Address • Branches • Current inventory • Inventory filters • Active-listing count 

- Share button 

All dealer storefronts must use the same application and database. 

Do not duplicate dealership inventory. 

Vehicles created by platform administrators for the dealership must automatically appear in the same dealership storefront once published. 

The architecture should later support: 

```
dealername.platformdomain.com
```

And custom domains such as: 

26 

```
dealerwebsite.com
```

Custom-domain management is not required for the first MVP. 

# **12. Private-Seller Listing Flow** 

Create: 

```
/sell-my-car
```

Use a mobile-friendly multi-step wizard. 

Save progress after every step. 

Allow users to leave and return later. 

## **Step 1: Vehicle identity** 

Fields: 

- Make • Model • Year • Trim 

## **Step 2: Price and usage** 

Fields: 

- Price • Currency • Negotiable • Mileage • Mileage unit • Transmission • Fuel type • Condition 

## **Step 3: Specifications** 

Fields: 

- Body type • Exterior color 

- Interior color 

27 

- Drivetrain • Engine size • Cylinders 

## **Step 4: History** 

Fields: 

- Number of owners • Ownership status • Accident history • Service history 

- Registration location 

## **Step 5: Description and location** 

Fields: 

- Description • City • Seller contact preferences 

## **Step 6: Images** 

Functions: 

- Upload multiple images • Set primary image • Reorder images • Delete images • View upload progress • Retry failed uploads 

## **Step 7: Preview and payment** 

Display: 

- Complete listing preview • Selected package • Price • Duration • Image allowance • Terms • Payment button 

Private listing statuses must be visible to the seller: 

```
Draft
Awaiting payment
Payment processing
```

28 

```
Under review
Changes requested
Active
Reserved
Sold
Expired
Rejected
Suspended
```

After verified payment: 

```
pending_payment → pending_review
```

Do not publish immediately unless moderation is disabled in platform settings. 

# **13. Payment Architecture** 

Create a provider-independent payment layer. 

Define an interface similar to: 

```
interfacePaymentProvider{
createCheckoutSession(
input:CreateCheckoutSessionInput
):Promise<CheckoutSession>;
verifyWebhook(
input:VerifyWebhookInput
):Promise<VerifiedPaymentEvent>;
getPaymentStatus(
providerPaymentId:string
):Promise<PaymentStatus>;
issueRefund?(
input:RefundInput
):Promise<RefundResult>;
}
```

Implement one provider initially. 

Stripe may be used for local development and testing. 

Structure the application so Stripe can later be replaced by: 

- A Lebanese bank gateway 

29 

• Tap Payments • PayTabs • Checkout.com • HyperPay • Another regional provider 

## **Payment flow** 

1. User completes a listing draft. 

2. Server loads the listing package from the database. 3. Server calculates the payment amount. 

4. Server creates a payment record. 

5. Server creates a hosted checkout session. 

6. User completes payment. 

7. Provider sends a webhook. 

8. Server validates the webhook signature. 

9. Server updates the payment record. 

10. Server marks the listing payment as paid. 

11. Listing moves to moderation. 

12. Moderator approves or rejects the listing. 

13. Approved listing becomes active. 14. Set <mark>`published_at` .</mark> 15. Set <mark>`expires_at` .</mark> 

Never: 

• Trust the price sent from the browser • Activate a listing from a success-page redirect • Expose payment secrets in the browser • Process duplicate webhook events twice 

Use idempotency for webhook processing. 

Create routes: 

```
/payment/success
/payment/cancelled
/api/payments/checkout
/api/payments/webhook/[provider]
```

# **14. Dealer Dashboard** 

Create: 

```
/dashboard/dealer
```

30 

Pages: 

```
/dashboard/dealer
/dashboard/dealer/inventory
/dashboard/dealer/inventory/new
/dashboard/dealer/inventory/[id]
/dashboard/dealer/leads
/dashboard/dealer/private-listings
/dashboard/dealer/offers
/dashboard/dealer/branches
/dashboard/dealer/team
/dashboard/dealer/analytics
/dashboard/dealer/profile
/dashboard/dealer/billing
/dashboard/dealer/settings
```

## **Dealer overview** 

Display: 

- Active inventory 

- Reserved vehicles 

- Sold vehicles 

- Expiring listings 

- Listings awaiting moderation 

- Listings with requested changes 

- New leads 

- Active offers 

- Listing views 

- WhatsApp clicks 

- Phone clicks 

## **Inventory functions** 

Support: 

- Search • Filter 

- Add vehicle 

- Edit vehicle 

- Duplicate vehicle 

- Mark as reserved 

- Mark as sold 

- Archive 

- Publish when policy allows 

- Submit for moderation when required 

- Unpublish 

- View public listing 

- Bulk status changes 

31 

## **Dealer vehicle form** 

Keep dealer entry fast. 

Required fields should be limited to: 

- Make • Model • Year • Price • Mileage • Primary image • Branch or contact information 

Other fields may be optional. 

## **Dealer publication behavior** 

When a dealership user attempts to publish a listing: 

1. Load the dealership’s current <mark>`listing_publication_policy` .</mark> 

2. Validate that the user has permission to publish or submit. 

3. Apply the policy on the server. 

4. Never trust a browser-supplied moderation result. 

Behavior: 

```
direct_publish
→ Set listing active
→ Set moderation_status to not_required
→ Set publication_source to dealer_direct
```

```
moderate_dealer_submissions
→ Set listing pending_review
→ Set moderation_status to pending
moderate_all_inventory
→ Set listing pending_review
→ Set moderation_status to pending
```

The dealer dashboard should clearly explain whether a vehicle: 

- Can be published immediately 

- Must be submitted for review • Is currently awaiting review • Requires changes before resubmission 

32 

# **15. Private-Seller Dashboard** 

Create: 

```
/dashboard/seller
```

Pages: 

```
/dashboard/seller
/dashboard/seller/listings
/dashboard/seller/listings/new
/dashboard/seller/listings/[id]
/dashboard/seller/payments
/dashboard/seller/enquiries
/dashboard/seller/offers
/dashboard/seller/profile
/dashboard/seller/settings
```

## **Overview** 

Display: 

- Draft listings • Awaiting-payment listings • Listings under review • Changes requested • Active listings • Expired listings • New enquiries • New dealer offers 

## **Listing cards** 

For each listing, display: 

- Primary image 

- Vehicle title 

- Price 

- Status 

- Views 

- Enquiries • Dealer offers • Expiration date 

Actions: 

- Edit 

33 

- Continue payment 

- Respond to moderation 

- Mark reserved 

- Mark sold 

- Renew 

- Archive 

# **16. Dealer Offers** 

Verified, active dealerships may make offers on active private listings. 

## **Offer requirements** 

- Amount must be greater than zero. 

- Currency must match the vehicle currency in the MVP. 

- Dealer may add a short message. 

- Offer must have an expiration date. 

- Dealer may withdraw an active offer. 

- Seller may accept or reject an offer. 

- Dealer may not see other dealers’ offer values. 

- Seller may see all offers on their listing. 

## **Offer submission** 

When an offer is submitted: 

1. Validate dealership status. 

2. Validate dealer verification. 

3. Validate private-listing status. 

4. Validate offer amount. 

5. Create the offer. 

6. Email the seller. 

7. Show the offer in the seller dashboard. 

8. Track an analytics event. 

## **Offer acceptance** 

When an offer is accepted: 

1. Update the offer status. 

2. Notify the dealership. 

3. Reveal relevant contact information if necessary. 

4. Suggest that the seller marks the car as reserved. 

5. Do not automatically complete the sale. 

6. Do not automatically mark the car as sold. 

34 

# **17. Admin-Managed Dealer Inventory** 

Platform administrators and authorized moderators must be able to create and manage vehicle listings on behalf of a dealership. 

Create routes such as: 

```
/admin/dealers/[dealerId]/inventory
/admin/dealers/[dealerId]/inventory/new
```

```
/admin/dealers/[dealerId]/inventory/[vehicleId]
```

Also support creating a dealership vehicle from the central listings section: 

```
/admin/listings/new
/admin/listings/new?dealerId=[dealerId]
```

## **Admin dealership inventory page** 

From a dealership details page, an administrator must be able to: 

- View the dealership’s complete inventory 

- Search the dealership’s inventory 

- Filter by listing status 

- Filter by branch 

- Filter by publication status 

- Filter by moderation status 

- Add a new vehicle 

- Edit an existing vehicle 

- Upload and reorder images 

- Assign the vehicle to a branch 

- Change the assigned branch 

- Publish or submit according to dealership policy 

- Unpublish a listing 

- Mark a vehicle as reserved 

- Mark a vehicle as sold 

- Archive or restore a listing 

- Duplicate an existing listing 

- View the public vehicle page 

- View listing history 

- View related audit logs 

Add a prominent action to the admin dealership page: 

```
Add vehicle for this dealership
```

35 

## **Admin-created dealer listing rules** 

When an administrator creates a vehicle for a dealership: 

```
seller_type = dealer
dealer_id = selected dealership
seller_profile_id = null
payment_status = not_required
created_by_profile_id = administrator profile
creation_source = platform_admin
```

Additional rules: 

- <mark>`branch_id`</mark> may be selected from the chosen dealership’s branches. 

- The branch must belong to the selected dealership. 

- 

- Private-seller payment must not be required. 

- The listing must follow the dealership publication policy. 

- 

- The administrator must not need to impersonate the dealership. 

- 

- The administrator must not need to log in as a dealership user. 

- 

- The creation action must be recorded in <mark>`audit_logs` .</mark> 

- • Subsequent admin edits must also be recorded. 

## **Central dealership selector** 

When creating a dealer-owned vehicle from <mark>`/admin/listings/new` :</mark> 

- Show a searchable dealership selector. 

- Show active dealerships by default. 

- 

- Allow the administrator to include suspended or archived dealerships through an explicit option. • Display the dealership’s verification status. 

- Display the dealership’s publication policy. 

- 

- After selection, load only branches belonging to that dealership. 

- 

- Prevent saving a branch from another dealership. 

- 

- Require explicit confirmation before creating inventory for a suspended dealership. 

- 

## **Admin publication behavior** 

When an administrator attempts to publish a dealer-owned listing, apply the selected dealership’s policy. 

### **Policy:** **<mark>`direct_publish`</mark>** 

Administrator may: 

- Save as draft • Publish immediately 

Immediate publication should: 

36 

```
status = active
moderation_status = not_required
publication_source = admin_direct
published_by_profile_id = administrator
published_at = current timestamp
```

### **Policy:** **<mark>`moderate_dealer_submissions`</mark>** 

Administrator may: 

- Save as draft 

- Submit for moderation • Publish immediately 

Immediate publication should: 

```
status = active
moderation_status = approved or not_required
publication_source = admin_direct
published_by_profile_id = administrator
published_at = current timestamp
```

Dealer-user submissions must still require moderation. 

### **Policy:** **<mark>`moderate_all_inventory`</mark>** 

By default, administrator-created listings must be submitted for moderation: 

```
status = pending_review
moderation_status = pending
```

An administrator with the required privileged permission may choose: 

```
Publish with override
```

The override must: 

- Display a warning 

- Require confirmation 

- 

- Require a written reason 

- 

- Set the vehicle to active 

- 

- Set <mark>`publication_source = admin_override`</mark> 

- 

- Set <mark>`published_by_profile_id`</mark> 

- Save the reason in <mark>`publication_override_reason`</mark> 

- Create an audit log 

- 

- Track an analytics event 

37 

A moderator must not approve their own submitted listing when separation-of-duties rules are enabled. 

That rule should be configurable through platform settings. 

# **18. Admin Dashboard** 

Create: 

```
/admin
```

Pages: 

```
/admin
/admin/listings
/admin/listings/new
/admin/moderation
/admin/dealers
/admin/dealers/[dealerId]
/admin/dealers/[dealerId]/inventory
/admin/dealers/[dealerId]/inventory/new
/admin/dealers/[dealerId]/inventory/[vehicleId]
/admin/users
/admin/payments
/admin/packages
/admin/reports
/admin/settings
/admin/audit-logs
/admin/analytics
```

## **Admin overview** 

Display: 

- Active dealer listings 

- Active private listings 

- Pending private-listing reviews 

- Pending dealer-listing reviews 

- Listings awaiting changes 

- Paid listings 

- Failed payments 

- New users 

- New dealerships 

- Reported listings 

- Total revenue 

- Revenue by payment type 

- Listings expiring soon 

38 

- Dealerships by publication policy 

- Admin-created dealer listings 

## **Dealer management** 

Each dealership admin page should display: 

- Dealership identity 

- Verification status 

- Subscription status 

- Publication policy 

- Branches 

- Team members 

- Active inventory 

- Pending inventory 

- Reserved vehicles 

- Sold vehicles 

- Recent leads 

- Recent admin activity 

Actions: 

- Edit dealership 

- Verify or reject dealership 

- Suspend or activate dealership 

- Change publication policy 

- Add a vehicle 

- View all inventory 

- Manage branches 

- Manage team 

- View audit logs 

## **Publication-policy management** 

Platform administrators must be able to change a dealership’s publication policy. 

The interface must: 

- Explain each policy 

- Show the current policy 

- Show the proposed policy 

- Warn that existing listings will not be automatically changed 

- Require confirmation 

- Save the administrator identity 

- Create an audit-log record 

39 

## **Moderation flow** 

Moderators must be able to: 

- Open a listing 

- Review vehicle data 

- Review images 

- Identify whether it is private or dealer-owned 

- Identify whether it was created by a dealer user or platform administrator 

- View the dealership publication policy 

- Approve 

- Reject 

- Request changes 

- Suspend 

- Add internal notes 

- View payment status 

- View seller or dealership history 

Rules: 

- An unpaid private listing cannot be approved. 

- A rejected listing must include a reason. 

- A change request must be visible to the seller or dealership. 

- Approval must set the publication date. 

- Approval must calculate the expiration date where applicable. 

- Dealer listings must follow the dealership policy. 

- Admin overrides must remain visible in the listing history. 

# **19. Image Uploads** 

Use Cloudinary. 

Requirements: 

- Signed uploads 

- No Cloudinary secrets in the browser 

- Multiple-image upload 

- Mobile camera upload 

- Desktop drag and drop 

- Upload progress 

- Failed-upload retry 

- Image reordering 

- Primary-image selection 

- File-size validation 

- File-type validation 

- Automatic compression 

- Responsive delivery 

- Thumbnail generation 

- WebP or AVIF when supported 

40 

Only vehicle owners, authorized dealer members, moderators, and admins with permission may manage attached images. 

Platform administrators must be able to upload and manage images for vehicles they create on behalf of dealerships. 

Delete orphaned uploads after a reasonable period. 

# **20. Search** 

Use PostgreSQL for the MVP. 

Do not add: 

- Elasticsearch • Typesense • Meilisearch 

Create indexes for: 

```
status
moderation_status
seller_type
make_id
model_id
year
price_minor
mileage
currency
city
dealer_id
branch_id
creation_source
published_at
expires_at
```

Keep search logic outside page components. 

Create a repository or service layer for marketplace queries. 

Design the search abstraction so it can later be replaced by a dedicated search engine. 

# **21. Listing Expiration** 

Private listings expire according to the purchased package. 

41 

Default example: 

```
30 days after publication
```

The rule must be configurable. 

Create a scheduled process using Vercel Cron or another appropriate scheduler. 

The process must: 

- Find listings approaching expiration 

- Send warning emails 

- Mark expired listings 

- Remove expired listings from public search 

Suggested reminders: 

- Seven days before expiration • One day before expiration 

- On expiration 

The job must be idempotent. 

## **Renewal flow** 

A seller may renew an expired listing. 

Renewal flow: 

1. Select renewal package. 

2. Create payment. 

3. Complete payment. 

4. Verify payment webhook. 

5. Extend or reset expiration date. 

6. Reactivate the listing if moderation rules allow. 

Do not renew based on the browser redirect alone. 

Dealer listing expiration may be controlled separately through dealership subscriptions or platform settings. 

# **22. Leads and Enquiries** 

Track: 

- WhatsApp clicks 

- Phone clicks 

42 

- Contact-form submissions 

- Email enquiries 

When practical, create a lead record before redirecting to WhatsApp. 

Dealers and sellers should be able to see their enquiries. 

Do not require buyers to register before clicking WhatsApp or calling. 

Admin-created vehicles for dealerships must route leads to the selected dealership or branch, not to the administrator who created the listing. 

# **23. Notifications** 

Use Resend. 

Create email templates for: 

- Welcome 

- Email verification 

- Payment confirmation 

- Payment failure 

- Listing submitted 

- Listing approved 

- Listing rejected 

- Changes requested 

- Listing expiring soon 

- Listing expired • Dealer offer received • Offer accepted • Offer rejected 

- New enquiry • Dealer invitation 

- Password reset 

- Dealer listing submitted for review 

- Dealer listing approved 

- Dealer listing rejected 

- Admin-created listing published 

- Dealership publication-policy changed 

Keep notifications behind a service layer. 

Prepare the architecture for official WhatsApp Business notifications later. 

Do not implement unofficial WhatsApp automation. 

43 

# **24. Analytics** 

Use PostHog. 

Track events such as: 

```
marketplace_viewed
search_performed
filter_applied
vehicle_viewed
dealer_storefront_viewed
whatsapp_clicked
phone_clicked
listing_started
listing_draft_saved
listing_submitted
checkout_started
payment_succeeded
payment_failed
listing_approved
listing_rejected
dealer_offer_submitted
dealer_offer_accepted
dealer_offer_rejected
favorite_added
report_submitted
dealer_vehicle_created
admin_created_dealer_vehicle
dealer_vehicle_submitted_for_review
dealer_vehicle_published_directly
dealer_publication_policy_changed
admin_publication_override_used
```

Do not send sensitive personal information to PostHog. 

Create a reusable analytics wrapper. 

# **25. Error Monitoring** 

Use Sentry. 

Capture: 

- Server errors 

- Client errors 

- Payment failures 

44 

- Payment webhook failures 

- Upload failures 

- Cron failures 

- Moderation failures 

- Email-delivery failures 

- Unauthorized-access attempts where appropriate • Invalid dealership or branch assignments 

- Dealer-policy enforcement failures • Admin publication-override failures 

Do not expose secrets in error reports. 

# **26. SEO** 

Public pages should be server-rendered where practical. 

Implement: 

- Dynamic page titles • Meta descriptions • Open Graph metadata • Social-sharing images • Canonical URLs • Structured data • Breadcrumbs • Sitemap • <mark>`robots.txt`</mark> 

Do not index: 

• Dashboards • Admin pages • Payment pages • Draft listings • Rejected listings • Suspended listings • Unpaid listings • Dealership listings awaiting moderation 

Use human-readable URLs. 

# **27. Internationalization** 

Prepare the application for: 

- English • Arabic 

45 

• French 

The first release may be English-first. 

Support: 

- Translation keys 

- RTL layout for Arabic 

- Locale-aware formatting • Localized navigation • Localized interface labels 

Suggested routes: 

```
/en/cars
/ar/cars
/fr/cars
```

If localized routing delays the MVP, complete the translation architecture and English version first. 

Structured values such as year, mileage, make, and price should not be duplicated by language. 

# **28. Currency** 

Initially support: 

- USD • LBP 

Requirements: 

- Store amounts using integer minor units. 

- Do not use floating-point calculations. 

- 

- Create reusable money utilities. 

- Display currencies consistently. 

- Do not automatically convert currencies in the MVP. 

- Match dealer-offer currency to listing currency. 

- 

# **29. Security** 

Implement: 

- Supabase Row Level Security 

- Server-side authorization 

- 

- Zod validation 

- Rate limiting 

46 

- Signed payment webhooks 

- Signed Cloudinary uploads 

- Secure cookies 

- Safe redirect handling 

- Input sanitization 

- Ownership checks 

- Dealer-membership checks 

- Platform-role checks 

- Protection against mass assignment 

- Protection against insecure direct object references 

- File-size limits 

- File-type limits 

- Audit logging 

- Environment-variable validation 

Never expose: 

- Service-role database keys 

- Payment secrets 

- Cloudinary secrets 

- Email API secrets 

- VIN information by default • Private plate information by default 

Additional security rules: 

• A dealer user may only create or edit vehicles for dealerships where they have an active membership and sufficient role. 

- A dealer user may not assign a vehicle to another dealership. 

- A dealer user may not assign a branch belonging to another dealership. 

- A platform administrator may manage any dealership inventory. 

- An authorized moderator may manage inventory only when explicitly permitted. 

- The dealership publication policy must be enforced on the server. 

- A browser request must not be able to bypass moderation by supplying <mark>`status = active` .</mark> 

- Publication overrides must be restricted to privileged platform users. 

- Publication overrides must require a reason. 

- Publication overrides must be audited. 

# **30. Trust and Moderation** 

Include: 

- Dealer verification status 

- Listing moderation status 

- Report-listing function 

- Duplicate-listing detection where practical 

- Moderator notes 

- 

- Moderation history 

- 

- Publication history 

47 

- Human-readable listing references 

- Seller-type labels 

- Creation-source information for admins 

- Publication-source information for admins 

Do not claim that a vehicle has been mechanically verified unless a real inspection occurred. 

Use accurate labels such as: 

```
Verified dealer
Private seller
Listing reviewed
Vehicle condition not independently verified
```

Do not publicly display that an admin created a dealership listing unless the product explicitly needs that information. 

Keep that information available in admin audit records. 

# **31. Design Requirements** 

The interface should feel: 

- Clean • Modern • Trustworthy • Automotive-focused • Mobile-first • Practical 

- Easy for non-technical users 

Avoid: 

- Excessive animation 

- Overly dense dashboards 

- Large marketing sections above marketplace inventory 

- Fake buttons 

- Placeholder functionality that appears complete 

- Unnecessary visual complexity 

## **Required components** 

Create reusable components for: 

- Vehicle card 

- Dealer card 

- Price display 

- Listing-status badge 

48 

- Seller-type badge • Verified badge • Publication-policy badge • Publication-policy explanation • Search bar • Dealer selector • Branch selector • Filter sidebar • Mobile filter drawer 

- Image gallery • Pagination 

- Loading skeleton • Empty state • Error state • Confirmation dialog 

- Privileged-override dialog 

- Audit-history panel • Toast notification 

- Multi-step form • Stepper • Dashboard navigation • Data table • Dealer-offer card • Payment-status card 

# **32. Suggested Routes** 

## **Public** 

```
/
/cars
/cars/[listingReference]-[slug]
/dealers
/dealers/[slug]
/sell-my-car
/pricing
/how-it-works
/about
/contact
/login
/register
/forgot-password
/payment/success
/payment/cancelled
```

49 

## **Private seller** 

```
/dashboard/seller
/dashboard/seller/listings
/dashboard/seller/listings/new
/dashboard/seller/listings/[id]
/dashboard/seller/payments
/dashboard/seller/enquiries
/dashboard/seller/offers
/dashboard/seller/profile
/dashboard/seller/settings
```

## **Dealer** 

```
/dashboard/dealer
/dashboard/dealer/inventory
/dashboard/dealer/inventory/new
/dashboard/dealer/inventory/[id]
/dashboard/dealer/leads
/dashboard/dealer/private-listings
/dashboard/dealer/offers
/dashboard/dealer/branches
/dashboard/dealer/team
/dashboard/dealer/analytics
/dashboard/dealer/profile
/dashboard/dealer/billing
/dashboard/dealer/settings
```

## **Admin** 

```
/admin
/admin/listings
/admin/listings/new
/admin/moderation
/admin/dealers
/admin/dealers/[dealerId]
/admin/dealers/[dealerId]/inventory
/admin/dealers/[dealerId]/inventory/new
/admin/dealers/[dealerId]/inventory/[vehicleId]
/admin/users
/admin/payments
/admin/packages
/admin/reports
/admin/settings
/admin/audit-logs
/admin/analytics
```

50 

## **API routes** 

```
/api/payments/checkout
/api/payments/webhook/[provider]
/api/uploads/sign
/api/vehicles
/api/vehicles/[id]
/api/vehicles/[id]/publish
/api/vehicles/[id]/submit-for-review
/api/vehicles/[id]/publication-override
/api/vehicles/[id]/mark-sold
/api/vehicles/[id]/renew
/api/admin/dealers/[dealerId]/vehicles
/api/admin/dealers/[dealerId]/vehicles/[vehicleId]
/api/admin/dealers/[dealerId]/publication-policy
/api/offers
/api/offers/[id]
/api/leads
/api/reports
/api/cron/expire-listings
/api/cron/send-expiry-reminders
```

# **33. Code Organization** 

Use a maintainable structure similar to: 

```
src/
  app/
  components/
    ui/
    marketplace/
    vehicles/
    dealers/
    dashboard/
    admin/
    payments/
    forms/
  features/
    auth/
    vehicles/
    dealers/
    dealer-policies/
    payments/
    offers/
    leads/
    moderation/
```

51 

```
    audit/
    analytics/
  lib/
    supabase/
    cloudinary/
    payments/
    email/
    analytics/
    monitoring/
    validation/
    permissions/
    dealer-policies/
    money/
    dates/
  services/
  repositories/
  types/
  hooks/
  config/
  emails/
```

Separate: 

- UI • Business logic • Validation 

- Database access 

- Authorization 

- Dealer-policy enforcement • External services 

- Analytics • Notifications 

- Audit logging 

Avoid unnecessary abstractions, but do not place all logic inside route handlers or components. 

Create a dedicated server-side dealership-publication policy service. 

Example responsibilities: 

```
resolveDealerPublicationAction
canDealerUserPublishDirectly
canAdminPublishDirectly
requiresModeration
canUsePublicationOverride
applyDealerPublicationPolicy
```

Do not duplicate publication-policy logic across multiple pages or endpoints. 

52 

# **34. Environment Variables** 

Create <mark>`.env.example` .</mark> 

Include variables for: 

```
NEXT_PUBLIC_APP_URL
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
CLOUDINARY_CLOUD_NAME
CLOUDINARY_API_KEY
CLOUDINARY_API_SECRET
PAYMENT_PROVIDER
PAYMENT_SECRET_KEY
PAYMENT_PUBLIC_KEY
PAYMENT_WEBHOOK_SECRET
STRIPE_SECRET_KEY
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
STRIPE_WEBHOOK_SECRET
RESEND_API_KEY
EMAIL_FROM_ADDRESS
NEXT_PUBLIC_POSTHOG_KEY
NEXT_PUBLIC_POSTHOG_HOST
SENTRY_DSN
SENTRY_AUTH_TOKEN
CRON_SECRET
ADMIN_BOOTSTRAP_EMAIL
DEFAULT_LOCALE
SUPPORTED_CURRENCIES
DEFAULT_DEALER_PUBLICATION_POLICY
ALLOW_ADMIN_PUBLICATION_OVERRIDE
REQUIRE_PUBLICATION_OVERRIDE_REASON
ENFORCE_MODERATION_SEPARATION_OF_DUTIES
```

Only include Stripe variables inside the Stripe implementation. 

Validate environment variables at startup. 

53 

Never commit real credentials. 

# **35. Seed Data** 

Create a seed script containing: 

- Common vehicle makes 

- Common vehicle models 

- One platform admin 

- One platform moderator 

- Two fictional dealerships 

- Multiple branches 

- Dealer users 

- Sample dealer listings 

- Sample private listings 

- One USD 5 listing package 

- Sample offers 

- Sample leads 

- Sample payments 

- Different publication policies for the sample dealerships 

- At least one admin-created dealership vehicle 

- At least one dealer-created vehicle awaiting moderation 

Example dealership policies: 

```
Dealer A: direct_publish
Dealer B: moderate_dealer_submissions
```

Use realistic but fictional Lebanese data. 

Do not use real personal phone numbers. 

# **36. Testing** 

Add: 

- Unit tests 

- Integration tests 

- A small set of end-to-end tests 

## **Unit and integration coverage** 

Test: 

- Private-listing ownership 

54 

- Dealer data isolation • Listing visibility • Payment calculations 

- Package pricing • Payment-webhook verification 

- Webhook idempotency 

- Moderation approval • Moderation rejection 

- Listing expiration • Offer permissions • Offer acceptance • Offer rejection 

- Renewal logic 

- Money utilities 

- Dealer publication-policy resolution 

- Dealer-user direct publication 

- Dealer-user moderated submission • Admin direct publication 

- Admin-created dealership listing 

- Branch ownership validation 

- Admin publication override 

- Mandatory override reason 

- Policy-change audit logging 

- Existing listing behavior after a policy change • Publication-source tracking 

- Creation-source tracking 

## **Publication-policy tests** 

### **<mark>`direct_publish`</mark>** 

Test that: 

- Authorized dealer users can publish directly. • Platform administrators can publish directly. • The listing becomes active. 

- The publication source is recorded correctly. 

### **<mark>`moderate_dealer_submissions`</mark>** 

Test that: 

- Dealer-user listings become pending review. • Dealer users cannot bypass review. 

- Platform administrators can publish directly. 

- Platform administrators may submit for moderation. 

- The publication source is recorded correctly. 

55 

### **<mark>`moderate_all_inventory`</mark>** 

Test that: 

- Dealer-user listings require moderation. 

- Admin-created listings require moderation by default. 

- Unauthorized users cannot override. 

- Authorized admins can override. 

- Override requires a reason. 

- Override creates an audit log. 

- Override sets the correct publication source. 

## **End-to-end flows** 

### **Flow 1: Private seller** 

1. Register 

2. Create a listing 

3. Upload images 

4. Select package 

5. Pay 

6. Submit for moderation 

7. Receive approval 

8. View public listing 

### **Flow 2: Dealer direct publication** 

1. Dealer user logs in 2. Adds inventory 3. Dealership policy is <mark>`direct_publish`</mark> 

4. Publishes listing 5. Views listing publicly 

### **Flow 3: Dealer moderated publication** 

1. Dealer user logs in 2. Adds inventory 3. Dealership policy requires moderation 4. Submits listing 5. Moderator approves listing 6. Listing appears publicly 

### **Flow 4: Admin creates dealer inventory** 

1. Platform admin opens a dealership page. 

2. Clicks **Add vehicle for this dealership** . 

3. Creates the vehicle. 

4. Assigns a valid branch. 

5. Saves or publishes according to dealership policy. 

6. Vehicle appears in the correct dealership inventory. 

7. Vehicle appears in the correct public storefront after publication. 8. Audit logs identify the administrator. 

56 

### **Flow 5: Admin publication override** 

1. Dealership policy is <mark>`moderate_all_inventory` .</mark> 

2. Admin creates a dealer-owned listing. 

3. Admin selects **Publish with override** . 

4. System requires a reason. 

5. Admin confirms. 

6. Listing becomes active. 

7. Audit log is created. 

8. Publication source is <mark>`admin_override` .</mark> 

### **Flow 6: Dealer offer** 

1. Dealer browses private vehicles 

2. Dealer opens a private listing 

3. Dealer submits an offer 

4. Seller receives offer 

5. Seller accepts or rejects it 

### **Flow 7: Moderation rejection** 

1. Seller or dealership submits listing 

2. Moderator rejects listing 

3. Seller or dealership sees rejection reason 

4. Listing is edited and resubmitted 

### **Flow 8: Expiration** 

1. Listing reaches expiration date 2. Scheduled job marks it expired 

3. Listing disappears from search 

4. Seller sees renewal option 

# **37. Developer Experience** 

Include: 

- <mark>`README.md`</mark> 

- Local setup instructions 

- Supabase setup instructions 

- Migration instructions 

- Seed instructions 

- Cloudinary setup 

- Payment-provider setup 

- Stripe test setup 

- Webhook setup 

- Resend setup 

- Vercel deployment 

- Cron setup 

- Testing instructions 

57 

- Admin bootstrap instructions • Dealership publication-policy documentation • Admin-managed inventory documentation • Publication-override documentation • Audit-log documentation 

Use: 

• Strict TypeScript • Linting • Formatting • Clear naming • Useful comments only where necessary 

Do not leave critical flows as unfinished TODO items. 

Do not create buttons that do nothing. 

# **38. MVP Build Order** 

## **Phase 1: Foundation** 

Build: 

- Project setup • Database schema • Supabase migrations • Authentication • Profiles • Permissions • Row Level Security • Dealer publication-policy model • Publication-policy service • Public layout • Marketplace • Vehicle details • Dealer storefronts 

## **Phase 2: Private listings** 

Build: 

- Private-seller dashboard 

- Listing wizard • Draft saving 

- Cloudinary uploads 

- Listing packages 

- Payment abstraction 

- Initial payment provider 

58 

- Payment webhook • Moderation flow 

## **Phase 3: Dealer tools** 

Build: 

- Dealer dashboard 

- Inventory management 

- Dealer listing creation • Publication-policy enforcement 

- Dealer branches 

- Dealer team 

- Leads 

- Private-listing browser • Dealer offers 

## **Phase 4: Admin dealer inventory** 

Build: 

- Admin dealership details page 

- Admin dealership inventory page • Admin vehicle creation for dealerships 

- Admin vehicle editing 

- Dealer and branch selectors 

- Admin publication behavior • Publication-policy configuration • Publication override 

- Audit history 

## **Phase 5: Operations** 

Build: 

- Admin dashboard • Listing moderation • Reports • Listing expiration • Renewal flow • Email notifications • PostHog • Sentry • SEO • Tests • Deployment documentation 

59 

# **39. Explicit MVP Exclusions** 

Do not build: 

- Native iOS application 

- Native Android application 

- Instagram scraping 

- Unofficial WhatsApp automation 

- Financing approval 

- Insurance comparison 

- Vehicle ownership transfer 

- Escrow 

- In-platform messaging 

- Auction functionality 

- AI-generated prices 

- AI vehicle inspections 

- Vehicle-history reports 

- Automatic VIN decoding 

- Multi-country taxes 

- Marketplace payout splitting 

- Dealer sales commissions 

- Full accounting system 

- Microservices 

- Kubernetes 

- Elasticsearch 

# **40. Business Assumptions** 

Use these assumptions: 

- The initial market is Lebanon. 

- Private sellers pay per listing. 

- The initial private-listing price is approximately USD 5. 

- The listing price must be configurable. 

- Standard listings last approximately 30 days. 

- Dealer listings are covered by a subscription or commercial arrangement. 

- Buyers browse for free. 

- Buyers contact sellers directly. 

- The platform does not process the actual vehicle sale. 

- Dealer offers are non-binding. 

- USD is the primary currency. 

- LBP is also supported. 

- Featured listings may be introduced later. 

- Private listings normally require moderation. 

- Dealer listing moderation is configurable per dealership. 

- Platform administrators may create inventory for dealerships. 

- Admin-created dealership listings belong to the dealership, not to the admin. 

- Admin-created listings route enquiries to the dealership. 

60 

- The default dealership publication policy should be configurable. 

• Changing a dealership policy must not automatically republish, unpublish, approve, or reject existing listings. 

# **41. Acceptance Criteria** 

The MVP is complete only when: 

- A private seller can register. 

- A private seller can create a draft. 

- A private seller can upload and reorder images. 

- A private seller can select a package. 

- A private seller can pay for a listing. 

- Payment is verified through a webhook. 

- An unpaid listing cannot be published. 

- A moderator can review the listing. 

- An approved listing appears publicly. 

- A rejected listing remains private. 

- A seller can mark a vehicle as sold. 

- A seller can renew an expired listing. 

- A dealership can manage a branded storefront. 

- A dealership can add and manage inventory. 

- A dealership can assign vehicles to branches. 

- Dealer publication behavior follows the dealership’s policy. 

- A verified dealership can browse private listings. 

- A verified dealership can submit an offer. 

- A private seller can accept or reject an offer. 

- Buyers can contact sellers through WhatsApp. 

- Listings expire automatically. 

- Admins can configure listing packages. 

- Admins can configure publication policy per dealership. 

- Admins can add a vehicle for a selected dealership. 

- Admins can edit dealership inventory. 

- Admins can assign admin-created vehicles to valid dealership branches. 

- Admin-created vehicles appear in the correct dealership storefront. 

- Admin-created vehicles route leads to the dealership. 

- Admins do not need to impersonate dealership users. 

- Admin publication behavior follows the selected dealership’s policy. 

- Privileged publication overrides require a reason. 

- Overrides create audit logs. 

- Policy changes create audit logs. 

- Dealer data is securely isolated. 

- The application works well on mobile. 

- The application can be deployed to Vercel. 

- Documentation explains the complete setup. 

61 

# **42. Implementation Instructions for Codex** 

Before writing code: 

1. Review the requirements. 

2. Produce a concise technical implementation plan. 

3. Propose the final folder structure. 

4. Define the database migration order. 

5. List external services. 

6. List required environment variables. 

7. Identify major technical risks. 

8. State assumptions clearly. 

9. Explain how dealership publication policies will be enforced. 

10. Explain how admin-created dealer inventory will remain securely associated with the selected dealership. 

11. Explain how audit logs will capture privileged actions. 

Then implement the project incrementally. 

After each major implementation stage: 

1. Summarize what was completed. 

2. List files created or modified. 

3. Run relevant tests. 

4. Report test results. 

5. Fix errors before moving forward. 

6. State what remains. 

Do not produce the entire application as one massive, unstructured code response. 

Prefer: 

- Simplicity 

- Security 

- Maintainability 

- Clear business rules 

- Reliable payment handling 

- Strong data isolation 

- Mobile usability 

- Centralized publication-policy enforcement 

- Complete auditability of privileged actions 

Do not silently change the stack or product requirements. 

Where an external integration cannot be completed without credentials: 

- Build the integration boundary 

- Add environment variables 

- Add a development fallback where safe 

- Add setup documentation 

- Clearly state what credentials are required 

62 

The final result must be a functioning MVP rather than a collection of disconnected screens. 

63 

