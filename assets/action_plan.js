/* Follow-up choices for entry-based actions. All answers stay on this page. */
((root) => {
'use strict';
const choices=Object.create(null);
const set=(slugs,question,yes,ready,no,missing)=>{
  for(const slug of slugs.split(' '))choices[slug]=[question,yes,ready,no,missing];
};
set('old-age-security-pension-oas','Did Service Canada confirm your pension start date?',
  'I have a start date','Check the date on your letter. If you already get the pension, compare the payments with your Service Canada statement.',
  'I need to check','Look for a letter sent around your 64th birthday. If it never came, ask Service Canada whether you need to apply.');
set('guaranteed-income-supplement-gis','Do you receive Old Age Security?',
  'I get the pension','Check the income limit for your household. Leave out Old Age Security and the supplement itself. If you have a partner, check which pension they receive.',
  'Not receiving it yet','Check your Old Age Security start date first. You need to receive that pension to get the supplement.');
set('employee-stock-option-deduction','Does your T4 show an option deduction?',
  'I see a deduction','Enter the T4 codes as shown. If you imported the slip, check the deduction before adding anything by hand.',
  'I only see a benefit','Ask payroll whether the options qualify for a deduction and whether your T4 needs a correction. Keep the exercise statement.');
set('indian-act-section-87-tax-exemption','Has payroll identified the exempt part of your pay?',
  'Payroll has checked','Compare the exempt amount in box 71 of your T4 with your pay records. Keep the taxable and exempt portions separate.',
  'I need to check','Write down where you worked, where you lived and where your employer is based. Ask payroll to review those facts against the CRA guidelines.');
set('quebec-amount-for-a-person-living-alone','Did another adult live with you at any time in 2026?',
  'There was another adult','A roommate generally rules this out. For an adult child or grandchild studying full time, check the program of study and box A on the RL-8 slip.',
  'No other adult','Check that you kept a home throughout 2026. Living with children under 18 can still count. Complete Schedule B on the Quebec return.');
set('quebec-grocery-and-energy-payment','Did you file your 2024 Quebec return?',
  'I filed for 2024','Check the solidarity credit notice for July 2025 to June 2026. Look for a separate deposit or cheque from June 2026 onward. There is no separate application.',
  'I did not file','File your 2024 Quebec return by December 31, 2028. If you received last-resort financial assistance in December 2024, check the filing exception.');
set('b-c-home-owner-grant','Did you apply for the B.C. grant for 2026?',
  'I applied this year','Check your application status and the balance on your property tax account. Keep your confirmation number.',
  'I need to apply','Use your property tax notice to apply through B.C. You need to claim the grant each year even if your bank pays the tax.');
set('b-c-property-tax-deferment','Have you checked the grant first?',
  'I checked the grant','Use the remaining property tax balance to compare the loan interest and repayment terms with paying now.',
  'Which grant?','Check the B.C. Home Owner Grant. It reduces your bill. If you defer the remaining balance, you borrow against your home and repay with interest.');
set('saskatchewan-first-time-home-buyers-tax-credit','Is the home in Saskatchewan?',
  'In Saskatchewan','Check your purchase and move-in dates. If someone bought with you, agree on how to split the provincial amount before filing.',
  'In another province','The Saskatchewan credit requires a home in the province. Check the federal home buyers’ amount separately.');
set('basic-personal-amount','Have you started your 2026 tax return?',
  'I’ve started','Enter your income and the dates you lived in Canada. Look for “basic personal amount” on the federal return. Your software usually includes it automatically.',
  'Not yet','Set aside the tax slips you have for pay, pensions, bank interest or other income. If you made little or nothing, check the CRA’s “Do you have to file?” guide. Filing can keep benefit payments going.');
set('age-amount-for-people-65-and-older','Does your return show the right birth date?',
  'Yes','Enter the rest of your income. Your software uses your age and income to work out the credit. If you can’t use all of it, check whether your partner can use the rest.',
  'I haven’t checked','Look at the personal information section first. Check your date of birth before reviewing the age amount.');
set('b-c-property-transfer-tax-exemption-for-first-time-buyers ontario-land-transfer-tax-refund-for-first-time-buyers','Did your lawyer or notary already claim it at closing?',
  'Yes','Check your closing statement for the amount you received. Keep it with the registered transfer and the date you moved in. Check any rules about living in the home.',
  'No or not sure','Ask the person who registered your purchase for the tax calculation. If the break is missing, ask how to apply and when the claim is due.');
set('p-e-i-transfer-tax-exemption-for-first-time-buyers','Did you sign the first-time buyer declaration?',
  'Yes','Keep the signed declaration and registered deed. Record the date you moved in so you can check the province’s rule about how long you must live there.',
  'No or not sure','Ask the person registering your deed about the sworn declaration. Have your purchase documents ready before you sign.');
set('b-c-renters-tax-credit manitoba-renters-affordability-tax-credit','Do you have your rent records for each address?',
  'I have them','List each address, months you lived there, rent paid and landlord’s name. Use that list when your provincial tax software asks about rent.',
  'I need a record','Ask the landlord for a rent statement. Compare the dates and payments with your lease and bank records, including any months when you moved.');
set('business-accounting-and-legal-fees','Does the bill show which fees were for the business?',
  'Yes','Use the business part of the bill for ordinary bookkeeping or professional fees. Keep personal work and costs of buying property separate.',
  'Not clearly','Ask the accountant or lawyer for a bill that separates business work, personal work and any property purchase. Keep that breakdown with your payment record.');
set('business-use-of-a-personal-vehicle','Do you have a record of your work trips?',
  'I have a log','Use it to total the kilometres driven for work. Compare them with all the kilometres you drove in the year before splitting your car bills.',
  'I’m missing trips','Look for dated appointment records, trip details and odometer readings. Start a mileage log now and check what evidence the CRA accepts before claiming old trips.');
set('gst-hst-input-tax-credits','Do the invoices show the GST or HST you paid?',
  'Yes','Check that the purchases were for the business and the invoice has the details the CRA requires. Enter the share that counts on the GST/HST return.',
  'No or not sure','Ask suppliers for itemized invoices showing the tax. Check whether your business is registered for GST/HST and whether the purchase counts before claiming it.');
set('home-workspace-for-the-self-employed','Do you know how much of your home you use for work?',
  'Yes','Keep the measurements for your workspace and whole home. If the room is shared, record the time you use it for work. Use those figures to split the bills that count.',
  'Not yet','Measure the workspace and the whole home. Note when you use a shared room for work, then gather your rent or utility bills and check whether the workspace qualifies.');
set('canada-child-benefit','Have you already signed up for the Canada child benefit?',
  'Yes','Check your latest CRA child benefit notice. Tell the CRA about changes to who cares for the child, and keep your tax returns up to date.',
  'No or not sure','Check whether you applied when you registered the birth. If you didn’t, the person mainly responsible for the child can apply through CRA My Account or by mail.');
set('alberta-child-and-family-benefit new-brunswick-child-tax-benefit northwest-territories-child-benefit nunavut-child-benefit p-e-i-child-benefit','Do you already receive the Canada child benefit?',
  'Yes','Check your latest CRA child benefit notice for the provincial or territorial payment. You and a spouse or common-law partner, if you have one, need up-to-date tax returns.',
  'No or not sure','Check whether the child is registered with the CRA for the Canada child benefit. Start there and file your tax return. The CRA checks the local payment from those details.');
set('canada-disability-benefit-for-adults','Do you have current CRA approval for the disability tax credit?',
  'I’m approved','Find the years on your approval notice. Check the age and filing rules for the adult benefit, then apply to Service Canada. CRA approval alone does not start this payment.',
  'No or not sure','Look in CRA My Account for a disability tax credit decision. If you don’t have an approval, check the disability tax credit application before applying for the adult benefit.');
set('child-disability-benefit','Is the child approved for the disability tax credit?',
  'Yes','Check that the child is also registered for the Canada child benefit. If both are in place, look at your CRA child benefit notice for the disability payment.',
  'No or not sure','Check the child’s approval dates with the CRA. If you still need approval, start the disability tax credit application and check the child benefit registration too.');
set('disability-tax-credit','Has the CRA approved the disability tax credit for 2026?',
  'Yes','Check who can claim it and which years your approval covers. If the notice covers an earlier year, see whether the CRA already changed that return.',
  'No or not sure','Check the approval notice in CRA My Account. If you need to apply, fill out your part of the form and ask a medical professional who can sign for your condition to fill in theirs.');
set('canada-education-savings-grant quebec-education-savings-incentive-qesi','Has your child’s education savings plan provider requested the grant?',
  'Yes','Check the plan statement for grants actually paid. If the child has more than one plan, compare the deposits and grants before adding money.',
  'No or not sure','Ask the plan provider whether they offer this grant for your child and what they need to request it. Check the grant history before choosing a deposit.');
set('canada-learning-bond','Does the child already have an education savings plan?',
  'Yes','Ask the provider to request the Canada Learning Bond and check the result on the plan statement. You do not have to deposit your own money for the bond.',
  'Not yet','Ask an RESP provider about opening a plan and requesting the Canada Learning Bond. A deposit from you is not required for the bond.');
set('registered-education-savings-plan-resp','Is there already an RESP for the child?',
  'Yes','Gather statements from every plan for this child. Check total deposits before adding more and ask the provider which grants it can request.',
  'Not yet','Ask a bank or another RESP provider how to open a plan and which grants it can request. Ask relatives if they already have a plan for the same child.');
set('canada-employment-amount','Do you have the T4 slip for each job?',
  'I have my slips','Enter each T4 once. If your software imported the slips, check them against your copies. Then look for the Canada employment amount.',
  'I need a slip','Ask your employer for a T4 or check CRA My Account. Keep a list of the jobs you had so you can spot a missing slip.');
set('canada-groceries-and-essentials-benefit new-brunswick-harmonized-sales-tax-credit nova-scotia-affordable-living-tax-credit p-e-i-essentials-benefit','Did you file the return used for this payment?',
  'Yes','Check your CRA benefit notice for the dates and amount. If you have a spouse or common-law partner, check that they filed as well.',
  'No or not sure','Check the payment period in the entry, then find which year’s return it uses. File that return even if you earned nothing. A spouse or common-law partner needs to file too.');
set('canada-workers-benefit quebec-work-premium','Did you receive any of this benefit in advance?',
  'I received an advance','Find the advance payment slip or notice. Enter it along with your work income in tax software so the early payment is counted once.',
  'No or not sure','Check your payment notices first. Enter your pay or business earnings and your partner’s income if you have one. The software can then check what you qualify for.');
set('ontario-lift-credit','Have you entered the pay from all your jobs?',
  'Yes','If you have a spouse or common-law partner, add their tax information. Check the Ontario credit for workers with low incomes in your tax software.',
  'Not yet','Gather each T4 and compare it with any slips your software imported. Enter each job once before checking this Ontario credit.');
set('caregiver-amount-for-a-child-under-18','Do you have the child’s care details?',
  'Yes','Enter the child’s details in the caregiver section. Keep any medical statement the CRA asks for and check whether someone else is claiming for the child.',
  'Not yet','Write down what care the child needs and when. Check the entry for the age and care rules and whether the CRA requests a medical statement.');
set('caregiver-amount-for-a-partner-or-eligible-adult-dependant caregiver-amount-for-another-adult-relative northwest-territories-caregiver-amount quebec-tax-credit-for-caregivers','Have you gathered the details about the person you support?',
  'I have them','Use their age, income and care dates to check the rules in this entry. If someone else helps care for them, compare claims before filing.',
  'I need the details','Record the dates, where the person lived and what support you gave. Find the income figures or medical statement the entry asks for before claiming.');
set('manitoba-primary-caregiver-tax-credit','Have you registered as the person’s caregiver with Manitoba?',
  'Yes','Keep the registration and your dates of unpaid care. Check when you can first claim the caregiver credit on your Manitoba return.',
  'No or not sure','Check the province’s caregiver registration requirements first. Gather the name of the person receiving care and the dates you provided unpaid care.');
set('charitable-donations-and-gifts','Do you have an official donation receipt?',
  'I have it','Use the amount marked “eligible amount” on the receipt. Check whether you or your partner already claimed this gift before entering it.',
  'I need a copy','Ask the charity for an official copy. A credit card statement can help find the gift, but by itself it isn’t an official donation receipt.');
set('child-care-expenses ontario-childcare-access-and-relief-from-expenses-credit','Do you have receipts showing who provided the child care?',
  'Yes','Check that the receipts show the child, provider, care dates and fees. Enter the federal child care expenses first and check which partner must claim.',
  'I need receipts','Ask each provider for a receipt showing who provided care, for which child, when and how much you paid. Keep a list by child.');
set('quebec-childcare-expense-tax-credit','Do you have the childcare receipt or RL-24?',
  'Yes','Enter the slip or receipt in the childcare section of your Quebec software. Include any advance payments you already received.',
  'I need a copy','Ask the childcare provider for the receipt or a copy of the RL-24. Check your Revenu Québec notices for any advance payments.');
set('federal-tuition-amount','Did your school give you a tuition slip?',
  'I have it','Enter the fees and study months on the slip. Check your last CRA tax notice for tuition left over from earlier years.',
  'I need it','Look in your school’s student portal or ask the registrar for the tuition certificate. An ordinary bill may include costs that do not count.');
set('government-student-loan-interest','Do you have the interest statement for your government student loan?',
  'Yes','Enter only the interest shown for the government loan. Leave out loan repayments and interest from private borrowing.',
  'I need it','Look in the loan provider’s online account or ask for your annual interest statement. Check which part was interest before entering anything.');
set('first-home-savings-account-fhsa','Have you opened a first home savings account?',
  'Yes','Check how much you can still put in. Keep the opening date and separate records for cash deposits and transfers from an RRSP when you file.',
  'Not yet','Check the age, residence and first-home rules first. If you qualify, ask a bank or investment firm about opening an FHSA before counting any deposits.');
set('first-time-home-buyers-gst-hst-rebate','Did your builder already take the rebate off the price?',
  'Yes','Find the rebate on the closing statement. Keep the builder’s paperwork and check which rebate was credited before applying for anything else.',
  'No or not sure','Ask the builder or the person who handled the sale for the final statement. If it wasn’t credited, check the CRA application for your type of purchase.');
set('home-buyers-amount quebec-home-buyers-tax-credit','Are you claiming with another buyer?',
  'We bought together','Check which buyers qualify. Agree on the share each person will enter, and keep that split with the purchase paperwork.',
  'I’m the only buyer','Find the purchase and move-in dates. Check the first-home rules and enter the purchase in your tax software if you qualify.');
set('manitoba-homeowners-affordability-tax-credit','Is the credit already on your municipal property tax bill?',
  'It’s on the bill','Keep the bill showing the amount already applied. Don’t claim the same amount again on your tax return.',
  'It’s missing or unclear','Ask the municipality for the full tax bill. If the credit is missing and you qualify, check the Manitoba section of your tax software.');
set('medical-expense-tax-credit','Do you know what you paid after insurance?',
  'Yes','Add only the costs that count from one 12-month period ending in the tax year. Leave out costs already claimed or paid back.',
  'Not yet','Get your insurer’s statements and receipts from the providers. Match each bill to what insurance paid before adding up your share.');
set('refundable-medical-expense-supplement quebec-refundable-tax-credit-for-medical-expenses','Have you entered your medical or disability support costs?',
  'Yes','Check your work earnings and the income asked for on the return. Your software uses those figures and the costs that count to check this extra payment.',
  'Not yet','Start with the medical receipts or disability support costs on the return. Gather your work earnings too. The medical bills alone can’t tell you whether you qualify.');
set('moving-expenses-for-work-or-study','Have you compared the distances from both homes?',
  'Yes','If the move passes the distance and work or school rules, total the moving costs that count. Leave out anything paid back to you tax-free.',
  'Not yet','Write down the old home, new home and new work or school address. Compare the shortest usual public routes to see whether the move brought you at least 40 km closer.');
set('nova-scotia-property-tax-rebate-for-seniors','Do you have proof that your municipal tax bill was paid in full?',
  'Yes','Keep the paid bill and proof of ownership with the application. Check the other Nova Scotia rules before you submit it.',
  'I need proof','Ask your municipality for the tax bill and a statement of payments. Check the application’s deadline and document list while you wait.');
set('ontario-energy-and-property-tax-credit','Do you have the housing costs for the year the entry asks about?',
  'I have the records','Use your rent receipts or municipal property tax bill for your main home. Check the payment period and enter the costs on the matching ON-BEN form.',
  'I need records','Ask for a rent statement or a copy of the property tax bill. Write down the dates you lived at each address and check which year’s records you need.');
set('pension-income-amount pension-income-splitting','Do you have your pension slips?',
  'I have them','Enter each pension slip and check which payments count. If splitting pension income with a spouse or common-law partner, compare both returns and use the same agreed split.',
  'I need a slip','Ask the pension provider for the missing slip and identify the type of pension. CPP, QPP and OAS alone do not qualify for the pension income amount.');
set('quebec-home-support-services-for-seniors','Do your bills list the home services separately?',
  'Yes','Match the services that count to what you paid. Enter any advance payments when you complete the Quebec home-support section.',
  'I need a breakdown','Ask the provider for itemized invoices and gather proof you paid. Check the rules for the type of housing you live in before entering a total.');
set('quebec-senior-assistance-tax-credit','Have you checked your Quebec tax notice?',
  'I have the notice','Look for the senior assistance credit and keep the notice. If you and a partner can split it, check that your returns agree.',
  'Not yet','File your Quebec return and, if you have a partner, check that they filed too. Review the Quebec notice when it arrives.');
set('quebec-shelter-allowance','Do you have your housing bills or lease?',
  'Yes','Compare the housing costs that Quebec counts with the income for the year in the entry. If you meet the age or child and income rules, apply separately through Revenu Québec.',
  'Not yet','Ask for a lease copy or collect your housing bills and proof of income. Check the documents on the shelter allowance application before adding up your own costs.');
set('quebec-solidarity-tax-credit','Do you have your December 31 housing record?',
  'Yes','Check the December 31 address on your Quebec return. Use the landlord’s housing slip if you rented a home that counts, or the municipal tax bill if you owned it.',
  'I need it','For a rented home, ask your landlord about the RL-31. For a home you owned, ask the municipality for the property tax bill. Check whether the home counts.');
set('quebec-tax-credit-for-access-to-homeownership','Do you have proof the municipal transfer duties were paid in full?',
  'Yes','Keep the bill, payment record and deed together. Enter any advance payment you already received when your Quebec software asks about this credit.',
  'I need proof','Ask the municipality for a copy of the transfer-duty bill and payment record. Check the first-home or disability rules before entering a claim.');
set('rrsp-contribution-deduction','Do you have your latest CRA tax notice and RRSP receipts?',
  'I have both','Compare the receipts with your CRA limit and your own recent deposits. Enter all the receipts, then choose how much to claim this year.',
  'I’m missing one','Check CRA My Account for your latest notice and ask your bank for missing RRSP receipts. Check what you already put in before depositing more.');
set('rrsp-home-buyers-plan','Have you asked your RRSP provider about the Home Buyers’ Plan?',
  'Yes','Use the provider’s Home Buyers’ Plan withdrawal paperwork. Keep the purchase agreement and watch your CRA tax notice for the repayment schedule.',
  'Not yet','Before taking money out, ask your provider which Home Buyers’ Plan form you need. Check the first-home and repayment rules before making the withdrawal.');
set('tax-free-savings-account-tfsa','Have you checked deposits to all your TFSAs?',
  'Yes','Compare the deposits and withdrawals with CRA records. Allow for recent transactions the CRA may not have yet before adding more.',
  'Not yet','Gather statements from each TFSA provider. List the dates and amounts you put in and took out, then check how much the TFSA rules let you add now.');
set('union-dues-and-mandatory-professional-fees','Are the dues already on your job’s tax slip?',
  'Yes','Enter the slip first. Compare it with your dues receipt and add only an amount that counts and is missing from the slip.',
  'No or not sure','Ask the union or professional body for a receipt. Compare it with the dues on your employment slip before adding anything.');
set('nova-scotia-childrens-sports-and-arts-tax-credit p-e-i-childrens-wellness-tax-credit quebec-tax-credit-for-childrens-activities saskatchewan-active-families-benefit yukon-childrens-arts-amount yukon-childrens-fitness-tax-credit','Did your child take an activity you paid for?',
  'Yes','Find the registration receipt showing the child’s name, program, dates and fee. Check the age and program rules in this entry before entering the part that counts.',
  'No or not sure','Check the list of programs in the official rules. If none fits, skip this step. If one fits, ask the organizer for a receipt and the dates the activity ran.');
set('newfoundland-and-labrador-physical-activity-tax-credit','Did you pay to join a physical activity program?',
  'Yes','Get the receipt showing who took part, the program and the fees. Check which fees count and leave out any amount you were paid back.',
  'No or not sure','Look at the province’s list of programs that count. If neither you nor a family member paid for one, you can skip this step.');
set('newfoundland-and-labrador-disability-benefit','Do you already have federal disability tax credit approval?',
  'I’m approved','Find your approval and the years it covers. Check that your tax return is filed, then look for the provincial benefit decision.',
  'No or not sure','Check CRA My Account for a decision. If you don’t have approval, start by checking the federal disability tax credit rules. The province uses that approval.');
set('newfoundland-and-labrador-seniors-benefit','Have you checked the CRA’s payment notice?',
  'I have the notice','Compare the payment dates with the period in the entry. Check the income from the returns for you and your partner, if you have one.',
  'Not yet','Check whether you and your partner, if you have one, filed the return used for this payment. Look in CRA My Account for the benefit notice.');
set('saskatchewan-graduate-retention-program','Do you have a graduate retention certificate?',
  'Yes','Check the graduation information on the certificate and enter it in your Saskatchewan tax software. Keep a copy with your tuition records.',
  'I need the certificate','Ask your school or Saskatchewan about a graduate retention certificate for your program. Your ordinary tuition slip alone won’t tell you the credit.');
set('northwest-territories-cost-of-living-tax-credit nunavut-cost-of-living-tax-credit','Did you live in the territory on December 31?',
  'Yes','Enter the territory and your income in tax software. Open the territorial credits section to see the calculation and check whether an extra amount applies to you.',
  'No or not sure','Check your address and move dates before choosing the territory in tax software. Check the official residence rules if you moved around year-end.');
set('nunavut-amount-for-young-children','Was a child in your care young enough for this amount?',
  'Yes','Enter the child’s date of birth in your Nunavut tax software. If both partners qualify, check who has to claim first.',
  'I need to check','Compare the child’s birthday with the age and date in the entry. If the child is too old for this amount, skip this step.');
set('quebec-career-extension-tax-credit','Did you earn pay after turning 65?',
  'Yes','If your 65th birthday fell during the year, separate the pay earned before and after it. Use the part that counts when your Quebec software asks about the career extension credit.',
  'No or not sure','Compare your birthday with the dates you worked. Pension payments alone are not work earnings for this credit.');
set('alberta-seniors-property-tax-deferral','Are you considering a loan to pay your property tax?',
  'Yes','Read Alberta’s interest rate and loan terms. Keep your property tax bill and ownership papers handy if you decide to apply.',
  'No or not sure','This program lets qualifying owners put off paying through a loan. Check the interest and when you must repay it before deciding whether to apply.');
set('new-brunswick-seniors-home-renovation-tax-credit home-accessibility-tax-credit','Did you pay for work that made the home safer or easier to use?',
  'Yes','Find the itemized bill, proof of payment and a description of the change. Check which work counts and whether anyone paid you back before entering the cost.',
  'No or not sure','Check the examples of lasting changes in the official rules. If work might fit, ask the contractor for a bill that separates it from ordinary maintenance.');
set('northern-residents-deductions','Is your community on the CRA’s northern or intermediate zone list?',
  'Yes','Check that you lived in a listed zone long enough. Gather your addresses and dates. If you claim travel as well, keep separate records for the trips.',
  'I need to check','Find your community on the CRA’s official zone list below. Your province or territory alone does not establish that your home qualifies.');
set('amount-for-an-eligible-dependant','Did the person you supported live with you?',
  'Yes','Gather the dates you lived together, their income and any support agreement. Check the relationship and marital status rules and whether someone else can claim.',
  'No or not sure','Check the living-arrangement rules and any exceptions first. Do not enter the claim because of a family relationship alone.');
set('canada-training-credit','Do you know your available Canada training credit limit?',
  'Yes','Enter the tuition or exam fees that count in your tax software. Compare the result with the limit on your latest CRA tax notice.',
  'I need to check','Find the training credit limit on your latest CRA tax notice or in CRA My Account. Then check whether the course or exam fee counts.');
set('tuition-transfer-to-a-parent-or-grandparent','Has the student entered their tuition slip on their own return?',
  'Yes','Use the student’s return to see how much current-year tuition is left to transfer. The student chooses the amount. The relative enters that same amount.',
  'Not yet','Start with the student’s tuition slip and their own return. A parent or grandparent should wait until the student has calculated and signed over an amount.');
set('rdsp-disability-savings-grant-and-bond','Is there already a disability savings plan for the person?',
  'Yes','Ask the bank that holds the RDSP whether it has requested the grant and bond. Check the statements and ask about repayment rules before taking money out.',
  'Not yet','Check the disability tax credit approval and the plan’s age and residence rules. If they fit, ask a bank that offers RDSPs about opening a plan and requesting grants or bonds.');
set('cpp-or-qpp-contributions-on-self-employment-income','Have you entered your business income and your other pay?',
  'Yes','After entering the costs that count for your business, check the pension contributions in your software. It splits the amounts that are claimed in different places.',
  'Not yet','Gather the receipts for your business income and costs and any tax slips from an employer. Your software needs both before it can work out the pension contributions.');
set('gst-hst-small-supplier-threshold','Have you totalled your sales by calendar quarter?',
  'Yes','Check your sales against both GST/HST tests in the entry. If you crossed the limit, confirm the date you need to register and start charging the tax.',
  'Not yet','Group your sales by calendar quarter. Include the sales the GST/HST rules count. Then compare the figures with the registration rules before deciding whether to charge tax.');
set('spouse-or-common-law-partner-amount','Do you know the income from your partner’s return?',
  'Yes','Enter the amount your partner reports as net income, even if it’s zero. Check the dates you supported them and whether your software allows the credit.',
  'I need to check','Ask your spouse or common-law partner for the income on their tax return. You each file a separate return. Leave this step for later if you don’t have their figure.');
set('quebec-independent-living-tax-credit-for-seniors','Do you have an itemized bill for the equipment or care?',
  'Yes','Check whether the purchase or care is on Quebec’s list. Enter only the cost that counts and keep the bill with proof of payment.',
  'Not yet','Ask the supplier or care provider for a bill showing exactly what you or your partner paid for. Check that item or service against the Quebec rules.');
set('unused-disability-amount-from-a-dependant','Has your relative worked out the credit on their own return?',
  'Yes','Check the part your relative could not use. If your relationship and the support you provide meet the rules, enter only the part you can claim.',
  'Not yet','Find the relative’s disability tax credit approval and complete their own tax calculation first. You need the unused amount before you can enter a transfer.');
set('disability-supports-for-work-or-school','Did you pay for a support that let you work or study?',
  'Yes','Find the receipt and check whether your support is on the official list. Keep any medical proof it asks for and don’t reuse the same cost as a medical expense.',
  'No or not sure','Check the official list for the support you used. Grant-funded research may count as well. If the support was unrelated, skip this step.');
set('quebec-parental-insurance-premiums-on-self-employment-income','Have you entered your business earnings after expenses?',
  'Yes','Enter what you paid into Quebec’s parental insurance plan. Check how the software splits those payments on the return.',
  'Not yet','Gather the records of your business income, expenses and amounts paid into the parental insurance plan. Enter those figures before checking this amount.');
function text(v){return typeof v==='string'?v.trim():'';}
function first(v){return (Array.isArray(v)?v:[v]).map(text).find(Boolean)||'';}
function forAction(slug,record={},picks={},action={}){
 let row=choices[slug];
 if(slug==='quebec-solidarity-tax-credit' && picks?.home!=='rent'){
  if(picks?.home==='own')row=['Do you have your municipal property tax bill?','I have it','For a home you owned on December 31, find the municipal property assessment roll number on the bill. Enter it when the Quebec solidarity tax credit form asks about your home.','I need a copy','Ask your municipality for the property tax bill showing the assessment roll number. Keep the bill with your December 31 address.'];
  else row=['Do you know where you lived on December 31?','Yes','Use that address when checking the Quebec solidarity tax credit. If the housing part does not apply to you, check whether you can get another part.','I need to check','Look up your December 31 address and who lived with you. Then check the Quebec form for the parts that fit your situation.'];
 }
 let question,yes,ready,no,missing;
 if(row){[question,yes,ready,no,missing]=row;}
 else {
  const steps=(Array.isArray(record?.steps)?record.steps:[record?.steps]).map(text).filter(Boolean);
  const eligibility=first(record?.who_for), keep=first(action?.keep)||first(record?.keep_these), watch=first(record?.watch_out);
  question='Have you checked who can use this tax break?';yes='It looks like a fit';no='Help me check';
  ready=steps[0]||text(action?.step)||text(record?.how)||'Read the official instructions before filing or applying.';
  if(steps[1] && ready.length<120)ready+=' '+steps[1];
  missing=eligibility?('Start here. '+eligibility):(keep?'Find this first. '+keep:'Open the official rules. Check the year, where you lived and what the program asks for.');
  if(watch && missing.length<125)missing+=' '+watch;
 }
 const url=text(record?.source)||text(action?.source);
 return {question,have:{label:yes,text:ready},need:{label:no,text:missing,...(/^https:\/\//.test(url)?{source:url,sourceLabel:'Check the official rules'}:{})}};
}
const api=Object.freeze({forAction,forRecord:(record,action,picks)=>forAction(record?.slug||record?.id,record,picks,action)});
root.FinderBranches=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);

;
/* A small local filing plan. This module reads supplied data. It never sends or saves answers. */
((root)=>{
 'use strict';
 const RQ='https://www.revenuquebec.ca/en/', CRA='https://www.canada.ca/en/revenue-agency/services/';
 const OFF={
  rentQC:RQ+'citizens/tax-credits/solidarity-tax-credit/components-of-the-solidarity-tax-credit/housing-component/',
  slip31:RQ+'online-services/forms-and-publications/current-details/rl-31/',
  workQC:RQ+'citizens/income-tax-return/completing-your-income-tax-return/line-by-line-help/201-to-260-net-income/line-201/',
  capQC:RQ+'businesses/source-deductions-and-employer-contributions/employers-principal-changes-for-2027/employers-principal-changes-for-2026-1/',
  t4:CRA+'tax/individuals/topics/about-your-tax-return/tax-return/completing-a-tax-return/personal-income/line-10100-employment-income.html',
  rl1:RQ+'citizens/income-tax-return/completing-your-income-tax-return/line-by-line-help/96-to-164-total-income/line-101/',
  desk:CRA+'tax/individuals/topics/about-your-tax-return/tax-return/completing-a-tax-return/deductions-credits-expenses/line-22900-other-employment-expenses/work-space-home-expenses/who-claim/detailed-method.html',
  workform:RQ+'online-services/forms-and-publications/current-details/tp-64-3-v/',
  cwb:CRA+'tax/individuals/topics/about-your-tax-return/tax-return/completing-a-tax-return/deductions-credits-expenses/line-45300-canada-workers-benefit-cwb/who-is-eligible.html',
  ccb:CRA+'child-family-benefits/canada-child-benefit/how-apply.html',
  file:CRA+'tax/individuals/topics/about-your-tax-return/you-have-file-a-return.html'
 };
 const arr=v=>Array.isArray(v)?v:v?[v]:[];
 const branch=(question,have,need,yes='I have it',no='I need it')=>({question,have:{label:yes,text:have},need:{label:no,text:need}});
 // The release embeds the branch catalogue before this module. Node callers load the same file.
 function branchLibrary(){
  if(root.FinderBranches?.forAction)return root.FinderBranches;
  if(typeof module!=='undefined'&&module.exports&&typeof require==='function'){
   try{return require('./finder_branches.js');}catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e;}
  }
  return null;
 }
 const first=s=>arr(s).filter(x=>typeof x==='string'&&x.trim())[0]||'';
 const present=as=>Object.entries(as).some(([k,v])=>k!=='region'&&arr(v).some(x=>x&&!['unsure','none','other'].includes(x)));
 function fullBranch(r,p,x){
  if(x.branch)return x.branch;
  const authored=branchLibrary()?.forAction?.(r.slug,r,p,x);
  if(authored?.question&&authored.have?.text&&authored.need?.text)return authored;
  const keep=first(x.keep)||first(r.keep_these), steps=arr(r.steps).filter(Boolean), watch=first(r.watch_out),
        follow=steps[1]||practicalStep(r),
        missing=keep?'Start by gathering this record: '+keep:practicalStep(r);
  if(r.action_level==='automatic_when_filing')return branch('Have you filed the return this program uses?',
   'Check your tax notice or benefit account to see whether this was already included. '+(watch||'Compare the amount and the period before asking for a change.'),
   (steps[0]||'File the tax return the program uses.')+' '+missing,'I have filed','Not yet');
  if(r.action_level==='apply_separately')return branch('Have you already applied for this program?',
   'Check your application status and the dates on any decision letter before sending another application. '+(watch||'Use the official contact if your details changed.'),
   practicalStep(r)+' '+missing,'Already applied','Not yet');
  if(r.action_level==='open_account')return branch('Do you already have this type of account?',
    (steps.slice(1).join(' ')||'Review transactions in the account and the limits in the official rules before adding money.'),
    (steps[0]||'Ask the provider about opening an account.')+' Check who can open it before you make a deposit.','I have one','Not yet');
  return branch('Do you have the records to check this claim?',follow,missing+' Check the official instructions if anything is missing.','I have the records','I need the records');
 }
 // Examples and maxima use the same published scope and province as directory cards.
 // Never invent a percentage, add entries together, or turn a limit into cash.
 // A matched illustration belongs to the answers that selected it. Never substitute
 // the catalogue's sample person for the visitor's household in a filing plan.
 function conflictingHousehold(text,p){
  const partner=arr(p.household).includes('partner'),kids=arr(p.household).includes('kids')||arr(p.events).includes('baby'),alone=arr(p.household).includes('alone');
  return !!text&&((partner&&/\b(single (?:parent|adult|tenant|renter|person)|single (?:with|without)|was single|lives? alone|lived alone|living alone|no (?:partner|spouse))\b/i.test(text))||
   (kids&&/\b(no children|without (?:any )?(?:children|dependants)|childless)\b/i.test(text))||
   (alone&&/\b(married|as a couple|with (?:her|his|their) spouse)\b/i.test(text)));
 }
 function profileAmount(m,p){
  const parts=[m.value,conflictingHousehold(m.example,p)?'':m.example,m.incomeNote].filter(x=>typeof x==='string'&&x.trim()).map(x=>x.trim());
  return parts.reduce((out,part)=>out.includes(part)?out:(out?out+' ':'')+part,'');
 }
 // Generic catalogue examples qualify the standard rate for people anywhere.
 // With a province selected, show only the qualification that fits that reader.
 function regionalDisplay(text,region){
  if(!text||region==='Quebec')return text||'';
  const known=!!region&&!['unsure','Federal'].includes(region),standard=known?'':'This uses the standard federal rate. ';
  const value=text.replace(/(?:The|Your) federal savings? (?:is|are) smaller in Qu[eé]bec\.\s*/gi,standard)
   .replace(/,?\s+before (?:any )?Qu[eé]bec(?:[’']s)? (?:federal tax )?adjustment(?=[.,;]|$)/gi,known?'':' at the standard federal rate');
  return (/\bfederal tax\b/i.test(value)?value.replace(/,?\s+outside Qu[eé]bec(?=[.,;]| if you owe)/gi,known?'':' at the standard federal rate'):value)
   .replace(/\s+([.,;])/g,'$1').replace(/ {2,}/g,' ').trim();
 }
 function answerValue(m,p,x){
  const r=m.r,id=r.slug,selected=p.region,local=root.DIRECTORY_LEDGER?.[id];
  if(x.generalOnly)return x.value;
  if(Number.isFinite(m.rank)&&m.value)return profileAmount(m,p);
  if(id==='quebec-solidarity-tax-credit')return x.value||m.value;
  const mismatch=conflictingHousehold(r.example?.story,p);
  if(mismatch&&id==='ontario-energy-and-property-tax-credit')return 'Your Ontario housing payment depends on your rent, your age and the income on your 2025 returns. Enter your eligible rent on form ON-BEN to check it.';
  if(mismatch&&id==='ontario-childcare-access-and-relief-from-expenses-credit')return 'Your Ontario child care amount depends on eligible care costs and the income on the adults’ returns. Enter the receipts in your tax software to check it.';
  if(id==='canada-employment-amount'&&selected==='Quebec'&&x.value)return x.value; // The pay-slip step covers two returns.
  if(id==='canada-workers-benefit'&&['Quebec','Alberta','Nunavut'].includes(selected))return (selected==='Quebec'?'Quebec':selected)+' has its own workers benefit calculation. Enter your work income and your spouse’s or common-law partner’s income, if any, in tax software to see your amount.';
  if(id==='canada-workers-benefit'&&/range you picked/.test(m.value||''))return m.value;
  const v=(local?.geo?.[selected]||local?.current),prefix=v?.period?v.period+' · ':'';
  if(v?.figure && v.qualifier && v.unit && v.detail && !conflictingHousehold(v.unit+' '+v.detail,p)){
   let text=prefix+v.qualifier+' '+v.figure+' '+v.unit+'. '+v.detail;
   return text;
  }
  if(!mismatch && v?.mode==='variable'&&r.example?.story&&/\$[\d,]+/.test(r.example.result||'')
      && (!selected||selected===r.example.province) && (!/\bdepends|varies/i.test(r.example.result)||/\$/.test(r.example.story))){
   return prefix+'Example. '+r.example.story;
  }
  return x.value||m.value||r.worth_display||v?.detail||'';
 }
 function practicalStep(r){return first(r.steps)||r.how||r.action_display||'Gather the tax slip or receipt for this claim.';}
 const effortGroup={automatic_when_filing:'automatic',enter_on_return:'return',business_expense:'return',apply_separately:'separate',open_account:'separate',after_approval:'separate',arrange_with_provider:'separate',check_registration:'review',check_bill:'review'};
 const effortLabels={automatic_when_filing:'Usually automatic after you file',enter_on_return:'One claim on your return',apply_separately:'Separate application',open_account:'Arrange it with the account provider',business_expense:'Keep records and enter a business expense',after_approval:'Apply once, then keep filing',check_registration:'Check whether you must register',arrange_with_provider:'Arrange it with your plan provider',check_bill:'Check your property tax bill'};
 function buildPlan(matches,p={}){
  const M=new Map(arr(matches).filter(m=>m?.r?.slug).map(m=>[m.r.slug,m]));
  const plans=[];const has=(k,v)=>arr(p[k]).includes(v), qc=p.region==='Quebec', rent=p.home==='rent', job=has('work','employee');
  const add=(rank,slug,details)=>{
   const m=M.get(slug);
   if(!m||plans.some(x=>x.slug===slug))return;
   const r=m.r, value=details.value ?? r.worth_by_province?.[p.region] ?? ((qc&&r.worth_quebec)||m.value||r.worth_display||'');
   plans.push({rank,id:slug,slug,source:r.source,sourceLabel:'Official rules',keep:r.keep_these||[],value,stage:'When you file',...details});
  };
  if(qc&&rent){
   add(p.income==='over150'?29:2,'quebec-solidarity-tax-credit',{
    title:'Get your Quebec rent slip',stage:'After year-end',
    why:p.income==='over150'?'At the income you picked, you’re unlikely to get this payment. Try the Revenu Québec estimate before you look for a slip.':'Quebec may pay you if you or your partner rented your home on December 31.',
    step:'Your landlord has until March 1, 2027 to send the 2026 RL-31 for the home you rented on December 31. If it hasn’t arrived by mid-March, ask for your tenant copy.',
    value:'Your rent alone won’t tell you. The amount depends on your income, your partner’s income if you have one, and who shared your home.',
    keep:['Your RL-31 slip','The lease and address for December 31'],
    source:OFF.rentQC,sourceLabel:'Revenu Québec housing rules',
    more:'Some homes don’t count, including subsidized low-rental housing (HLM). You could still get another part of the solidarity tax credit.',
    branch:branch('Do you have your RL-31 for 2026?',
     'In your Quebec tax software, find “solidarity tax credit” (Schedule D). Enter the home number from box A and the number of tenants from box B.',
     'Give your landlord the address and apartment number you rented on December 31. If you still can’t get the slip, contact Revenu Québec.','I have my slip','I’m missing my slip'),
    sources:[{label:'Estimate your payment on Revenu Québec’s site (check the dates)',url:RQ+'online-services/tools/solidarity-tax-credit-payments-estimator/'},{label:'Which tenants receive an RL-31',url:OFF.slip31}],
    deadline:{label:'March 1, 2027 · Last day for your landlord to send the slip',url:RQ+'businesses/rl-slips-and-summaries/sending-rl-slips-and-summaries/filing-deadline/'}
   });
  }
  if(qc&&rent){const slip=plans.find(x=>x.slug==='quebec-solidarity-tax-credit');if(slip)Object.assign(slip.branch.need,{source:RQ+'contact-us/tax-credits-rl-31-slip-shelter-allowance-and-qesi/',sourceLabel:'Contact Revenu Québec about a missing RL-31'});}
  if(qc && (rent||p.home==='own'))add(25,'quebec-shelter-allowance',{
   title:'Quebec shelter allowance',why:M.get('quebec-shelter-allowance')?.why,
   step:'Use your 2025 family income and housing costs to check eligibility. If you qualify, apply in Revenu Québec My Account by September 30, 2027.',
   source:RQ+'citizens/your-situation/low-income/shelter-allowance-program/eligibility-shelter-allowance-program/',sourceLabel:'Check shelter allowance eligibility',
   sources:[{label:'Apply for the shelter allowance',url:RQ+'citizens/your-situation/low-income/shelter-allowance-program/how-to-apply-for-the-shelter-allowance/'}],
   ...(rent?{branch:branch('Do you have your lease or renewal notice?',
    'Complete Parts 1 and 2 of the Statement of Rent (LEZ-14-V). Include your lease or renewal notice with the statement.',
    'Fill in Parts 1 and 2 of the Statement of Rent (LEZ-14-V). Then ask whoever receives your rent to complete and sign Part 3.',
    'I have it','I don’t have a copy')}:{})
  });
  if(qc && p.home==='own')add(p.income==='over150'?29:4,'quebec-solidarity-tax-credit',{
   title:'Find the number on your Quebec property tax bill',stage:'Gather first',
   why:'Owning the home you lived in can count toward the housing part of the solidarity tax credit. Income and household rules also apply.',
   step:'Check where you or your partner lived on December 31 of the year used for the payment. In Schedule D, enter the roll number or cadastral designation from your municipal property tax bill.',
   value:'The payment depends on the parts you qualify for and the income Quebec counts for you and your partner, if you have one.',
   keep:['Municipal property tax bill for the home','Quebec tax return and payment notice for the relevant year'],
   source:OFF.rentQC,sourceLabel:'Revenu Québec rules for homeowners',
   branch:branch('Do you have the municipal property tax bill?','Look for “numéro matricule” or “désignation cadastrale.” Enter that number in your Quebec tax software and keep the bill with your records.',
    'Ask your city or municipality for a copy of the property tax bill. Use the bill for the home and December 31 date in the official instructions.','I have the bill','I need a copy')});
  if(qc && !['rent','own'].includes(p.home))add(26,'quebec-solidarity-tax-credit',{
   title:'Check the sales tax part of the Quebec solidarity credit',stage:'When you file',
   why:'You may get the sales tax part even if you do not pay rent or own a home. Your income and household details matter.',
   step:'Find the solidarity tax credit in your Quebec tax software. Check your age, residence and income for the payment period. Enter your household details on Schedule D if needed.',
   value:'Check the period on your Revenu Québec notice. An income range by itself cannot tell you your payment.',
   keep:['Your Quebec tax return and payment notice','Your partner’s income details, if you have a partner'],
   source:RQ+'citizens/tax-credits/solidarity-tax-credit/',sourceLabel:'Revenu Québec solidarity credit',
   branch:branch('Have you seen a solidarity credit notice?','Check the dates and the parts of the credit shown on it. If your information is wrong, use Revenu Québec’s instructions to ask for a change.',
    'Check the credit in your Quebec return and whether you are signed up for direct deposit. Review the notice when it arrives.','I have a notice','No notice yet')});
  if(job){
   add(qc?5:18,'canada-employment-amount',qc?{
    title:'Enter the tax slips from your job',stage:'When your slips arrive',
    why:'One job can lower both your federal and Quebec tax bills. Your tax software checks both when you enter your slips.',
    step:'For each job, enter the T4. If you also got an RL-1, enter it for the same job in the Quebec section. Don’t add the pay from both slips together.',
    value:'Quebec can leave up to $1,450 of your pay out of its tax calculation. If you get the full break and pay Quebec tax at 14%, you save about $203.',
    keep:['T4 from each employer','Matching RL-1 if issued','Union dues receipt if the dues are missing from your slip'],
    source:OFF.workQC,sourceLabel:'Revenu Québec deduction for workers',
    more:'Quebec uses 6% of pay that counts, up to the limit. Look for “deduction for workers” on line 201. The federal “Canada employment amount” is separate. If your employer required you to pay for a place to work at home, check the home-office rules. Ask your employer about forms T2200 and TP-64.3. Leave out anything your employer paid back.',
    branch:branch('Do you have the tax slips from your job?',
     'Enter the slips or let your software import them. Compare the numbers with your copies. On the finished returns, look for “deduction for workers” in Quebec and “Canada employment amount” federally.',
     'Ask your employer for a copy. You may also find your T4 in CRA My Account and your RL-1 in Revenu Québec My Account. You still need to report the pay if a slip is late.',
     'I have my slips','I need a slip'),
    sources:[{label:'2026 maximum',url:OFF.capQC},{label:'T4 on the federal return',url:OFF.t4},{label:'RL-1 on the Quebec return',url:OFF.rl1},{label:'CRA home-office eligibility',url:OFF.desk},{label:'Quebec employment expenses certificate',url:OFF.workform}]
   }:{
    title:'Enter the T4 from each job',stage:'When your slips arrive',why:'Working for an employer may lower your federal tax bill.',
    step:'Enter or import each T4 in tax software. Check that the pay and tax taken off match your copy. Check the Canada employment amount on the return.',
    value:'Up to about $210 less federal tax in 2026 at the standard rate if you can use the full credit.',
    keep:['T4 from each job','Union dues receipt if the dues are missing from your slip'],
    branch:branch('Do you have your T4?','Enter it in your software. If it was imported, match it to the original before adding any missing slip.','Ask payroll for your T4 or check CRA My Account. Report your employment income even if a slip is late.'),
    source:OFF.t4,sourceLabel:'CRA employment slip instructions'
   });
  }
  if(rent && !qc){
   const rentMap={
    'British Columbia':['b-c-renters-tax-credit','Count the months you rented in B.C.','List your rental addresses, the rent you paid and the months you lived at each. Check the B.C. renter’s tax credit in your software.','You usually need to have rented a home that counts in B.C. for at least six one-month periods. Where you lived on December 31, your age, whether you have a partner or child, and your income also matter.'],
    Manitoba:['manitoba-renters-affordability-tax-credit','Count the months you rented in Manitoba','List the months you rented your main home in Manitoba. Open the renter’s affordability credit in the Manitoba section of your return.','What you get depends on how many months count. Check the rules if you shared a home or got help with your rent.'],
    Ontario:['ontario-energy-and-property-tax-credit','Gather your Ontario rent receipts','In the Ontario benefits section of your tax software, find form ON-BEN. Enter the rent that counts for your main home.','Ontario looks at what kind of home you rented, who lived there and what you made.']
   }, hit=rentMap[p.region];
   if(hit)add(4,hit[0],{title:hit[1],step:hit[2],why:hit[3],keep:['Lease and landlord details','Addresses, rent receipts and months you lived there'],value:p.region==='Ontario'?'You may get a payment. It depends on your housing costs and what you and your partner, if you have one, made.':undefined,
    branch:branch('Do you have your rental records?','In the provincial section of your software, enter what you paid and when you lived there. Keep the records in case you’re asked for them.','Ask the landlord for a rent statement. Compare it with your lease, payment records and move dates before entering a figure.')});
  }
  if(has('events','baby')||has('household','kids')){
   const provincial={
    Quebec:{
     step:'Quebec Family Allowance is separate from the federal benefit. Declaring a Quebec birth signs your child up with Retraite Québec. If you adopted, moved to Quebec, or your child was born elsewhere, apply to Retraite Québec.',
     more:'For all of 2026, Quebec lists $1,221 to $3,068 per eligible child under 18, before any supplements. Your income and custody arrangement affect what you receive. In shared custody, parents report their own situation; do not count the full amount twice.',
     sources:[{label:'Retraite Québec · Who qualifies and how to register',url:'https://www.retraitequebec.gouv.qc.ca/en/programs/family-allowance-measure/family-allowance-payment/eligibility'},{label:'Retraite Québec · Apply for Family Allowance',url:'https://www.retraitequebec.gouv.qc.ca/en/online-services-tools/application-family-allowance'},{label:'Retraite Québec · Family Allowance amounts by year',url:'https://www.retraitequebec.gouv.qc.ca/en/benefits-amounts-key-data'}]},
    'Newfoundland and Labrador':{
     step:'Also check your CRA benefit notice for the Newfoundland and Labrador Child Benefit. When you apply for the federal child benefit, the CRA checks the provincial one too. There is no second application.',
     more:'For July 2026 to June 2027, a family with one eligible child under 18 may get up to $157.33 a month from the province. The CRA uses the income on your 2025 returns. This is part of the same monthly payment.',
     sources:[{label:'CRA · Newfoundland and Labrador Child Benefit',url:CRA+'child-family-benefits/provincial-territorial-programs/province-newfoundland-labrador.html'}]},
    'Nova Scotia':{
     step:'Also check your CRA benefit notice for the Nova Scotia Child Benefit. When you apply for the federal child benefit, the CRA checks the provincial one too. There is no second application.',
     more:'For July 2026 to June 2027, a qualifying family may get up to $127.08 a month per child under 18 from Nova Scotia. The CRA uses the income on your 2025 returns. It sends both benefits in one monthly payment.',
     sources:[{label:'CRA · Nova Scotia Child Benefit',url:CRA+'child-family-benefits/provincial-territorial-programs/province-nova-scotia.html'}]}
   }[p.region];
   add(-1,'canada-child-benefit',{
    title:has('events','baby')?'Check the child benefit application for your baby':'Check your child benefit notice',stage:'Check now',why:'You could get a payment each month. When you have a child, you need to sign up for the federal benefit as well as file your return.',
    step:'If your child is already registered, check your CRA benefit notice. Otherwise the person mainly responsible for the child’s care can apply through the CRA.'+(provincial?' '+provincial.step:''),
    value:'The amount depends on the child’s age, whether you share care, and what you and your partner, if you have one, reported on an earlier return.',
    ...(provincial?{more:provincial.more,sources:provincial.sources}:{}),
    keep:['Child’s birth registration or proof of birth','CRA child benefit notice, if you have one'],source:OFF.ccb,sourceLabel:'CRA child benefit application',
    branch:branch('Was the child already registered for federal benefits?','Check your first or most recent notice. Tell the CRA about a change in custody or marital status. Do not send another federal application.','Check whether you consented to apply when registering the birth. If you did not, apply through CRA My Account or the CRA’s paper application.','Already registered','No or not sure')});
  }
  if(has('events','medical'))add(6,'medical-expense-tax-credit',{
   title:'Add up medical bills you paid yourself',stage:'Gather first',why:'Only some costs count. Your insurance statements show how much came out of your pocket.',
   step:'Pick a 12-month period ending in 2026. For bills that count, add what you paid after insurance for yourself, your partner and children under 18. Enter the total in tax software.',
   keep:['Receipts and proof of payment','Insurance statements','Prescriptions when required'],
   more:qc?'Check both returns. Quebec adds your income to your partner’s, if you have one, when it works out which bills count.':'If either partner can claim, compare both returns. The person who made less may get more back, provided they owe enough tax.',
   branch:branch('Do you have the receipts and insurance totals?','For each bill that counts, leave out anything your insurer paid back. Your software works out how much counts.','Get a claim statement from your insurer and duplicate receipts from the provider. Do not count an estimate or a bill already claimed.')});
  if(has('events','buy'))add(7,'home-buyers-amount',{title:'Find your closing papers',why:'Buying a first home can lower your federal tax. If you bought together, you share one limit.',
   step:'Check the rules about homes you owned before and when you plan to move in. In your software, look for “home buyers’ amount.” If you bought together, agree on how to split the claim.',
   keep:['Closing statement','Purchase agreement and possession date'],more:'Opening an FHSA and buying a home have different first-time buyer tests.'});
  if(has('events','tuition')||has('work','student'))add(8,'federal-tuition-amount',{title:'Get your tuition slip from your school',stage:'Gather first',
   why:'The school’s T2202 tells your software which Canadian tuition fees count.',step:'Download the T2202 from your student portal. Enter it in the tuition section. Check your last CRA tax notice for any tuition you didn’t use before.',
   keep:['T2202 or the appropriate foreign-school certificate','Last notice of assessment'],
   branch:branch('Do you have your tuition slip?','Enter the fees and months of study listed on your school’s slip. Your tuition bill can include costs that do not qualify.','Check the school’s student portal or ask its registrar. Some eligible foreign schools use a different certificate.')});
  if(has('events','gift'))add(9,'charitable-donations-and-gifts',{title:'Find your official donation receipts',why:'A gift to a registered charity can lower your tax bill if you have its official receipt.',
   step:'In the donations section, enter the amount marked “eligible amount” on each receipt. Check that neither partner has already claimed it.',keep:['Official donation receipt showing the eligible amount']});
  if(has('events','move'))add(10,'moving-expenses-for-work-or-study',{title:'Check the distance before adding moving costs',why:'Usually, your new home must be at least 40 km closer to your new job, business or school. Special rules apply to full-time students.',
   step:'Compare the shortest usual public route from each home to your new job or school. If the move counts, add your receipts and leave out anything you were paid back.',
   keep:['Both addresses and distance calculation','Moving receipts','Employer reimbursement statement']});
  if(p.disability==='yes')add(12,'disability-tax-credit',{title:'Check your disability credit approval',why:'How the condition affects daily life matters more than the name of a diagnosis. The CRA must approve the claim.',
   step:'Check CRA My Account for an approval that covers 2026. If you need to apply, ask a medical professional who can sign the form to fill in their part.',
   keep:['CRA approval and the years it covers','Application and the part signed by your medical professional'],stage:'Check now',
   branch:branch('Is there already a CRA approval?','See which years it covers and who can claim. If it covers a past year, check that year’s return to see if the CRA already changed it.','Check the rules first. If they fit, fill out your part of the disability tax credit form. Ask a medical professional who can sign for your condition to fill out theirs.','Already approved','No or not sure')});
  if(has('work','business')||has('events','start'))add(14,'business-accounting-and-legal-fees',{title:'Sort your business receipts from personal costs',stage:'Gather first',
   why:'Your business income and costs go on your return. Receipts help show which costs helped earn that income.',
   step:'List what you paid. For each cost, mark how much was for work. In the business section of your return, enter any fees that count for bookkeeping or preparing your taxes.',
   keep:['Invoices and proof of payment','Business records','How you split shared costs'],value:'A business cost that counts leaves less profit for you to pay tax on. The saving depends on your tax rate.'});
  if(job||has('work','business'))add(20,'canada-workers-benefit',{
   title:'Ask your software to check the workers benefit',why:'You worked this year. If your pay was modest, you could get money even if you owe no tax.',
   step:'Enter your pay slips or business earnings. Add your partner’s income if you have one. If the CRA already sent part of the benefit, enter the RC210 slip too.',
   value:qc?'Quebec has its own rules. Once you’ve entered the exact amounts, your tax software can show you the payment.':'You may get money even if you owe no tax. Your software can show the amount once you’ve entered your income and your partner’s, if you have one.',
   keep:['Work slips or business income','Your partner’s income from their return, if you have one','RC210 if the CRA paid some of the benefit early'],
   more:'If you studied full time for more than 13 weeks, you usually need a child who counts under the benefit rules at year-end. Your age and where you lived also matter.',
   source:OFF.cwb,sourceLabel:'CRA workers benefit eligibility'});
  if(has('work','pension'))add(15,'pension-income-amount',{title:'Enter your pension slips',step:'Enter each pension slip first. Let the software check the pension income amount. If you have a partner, check whether pension splitting helps.',why:'The type of pension matters. CPP, QPP and OAS alone do not qualify for the pension income amount.',keep:['T4A, T4RIF or other pension slips','Quebec slips if issued']});
  if(has('saving','retirement'))add(24,'rrsp-contribution-deduction',{title:'Check how much you can put in your RRSP',stage:'Before you put money in',why:'There’s a limit on how much you can put in and how much you can use to lower your tax bill.',
   step:'On your latest CRA tax notice, find “available contribution room.” Allow for anything you’ve put in since. When you file, enter your receipts and check the “RRSP deduction limit” on that notice.',keep:['Latest CRA notice','RRSP receipts for the relevant contribution periods'],value:'If you can claim the full $1,000 you put in and pay 30% tax on that part of your income, you save about $300. The $1,000 stays in your account.',
   more:'If you turn 71 in 2026, December 31, 2026 is the last day to put money into your own RRSP. Contributions to a younger spouse’s RRSP have different rules.',
   deadline:{label:'March 1, 2027 · Usual RRSP contribution deadline for 2026',url:CRA+'tax/individuals/topics/rrsps-related-plans/important-dates-rrsp-rrif-rdsp.html'}});
  if(has('saving','home')&&!has('events','buy'))add(23,'first-home-savings-account-fhsa',{title:'Check whether an FHSA fits your first home plan',stage:'Before you put money in',why:'Money you put into a first home savings account can lower your tax bill. You can take it out tax-free to buy a home if you meet the rules.',
   step:'Check who can open the account. If you already have one, check how much you can still put in this year.',keep:['Opening date and FHSA statements','Record of deposits and RRSP transfers'],value:'If you can claim the full $2,000 you put in and pay 30% tax on that part of your income, you save about $600. Moving money from an RRSP doesn’t give you this saving.'});
  if(p.care==='yes'){
   const id=[...M.keys()].find(k=>/caregiver-amount|quebec-tax-credit-for-caregivers|manitoba-primary-caregiver/.test(k));
   if(id)add(16,id,{title:'Gather the care and income details',why:'Care credits depend on who you support, their income and their need for help.',
    step:'Check this claim’s rules for your relationship and living arrangement. Enter your relative’s details and income. If someone else helps care for them, check who can claim what.',keep:['Income from your relative’s tax return','Dates and details of support','Medical statement if required']});
  }
  // Real-life changes point to their own guides, never to invented benefits.
  const guide=(rank,id,href,details)=>plans.push({id:'guide:'+id,slug:null,kind:'guide',href,rank,stage:'Check now',value:'',...details});
  if(has('events','job'))guide(0,'lost-my-job','/guides/life-events/lost-my-job/',{
   title:'Check whether to apply for Employment Insurance',why:'You said you lost a job. Waiting to apply can cost you benefits.',
   step:'Use Service Canada’s EI guide to check if you can apply now. You can start before your Record of Employment arrives.',
   source:'https://www.canada.ca/en/services/benefits/ei/ei-regular-benefit.html',sourceLabel:'Service Canada’s EI guide',
   keep:['Record of Employment, final pay and any severance statement','T4 and T4E slips when issued'],
   branch:branch('Have you already applied for EI?','Check your claim through Service Canada. Save your decision, payment record and tax slips for the return.','Check Service Canada’s eligibility questions first. If you may qualify, apply promptly even if your Record of Employment has not arrived.','I applied','Not yet')});
  if(has('events','separated'))guide(0.5,'separated-or-widowed','/guides/life-events/separated-or-widowed/',{
   title:'Check what to report about your partner',why:'You chose separation or the death of a partner. The steps and timing differ.',
   step:'Choose what happened below to find the first step. Keep the date and any notices about benefits or care of children.',
   source:CRA+'tax/individuals/topics/about-your-tax-return/tax-return/completing-a-tax-return/personal-address-information/marital-status.html',
   sourceLabel:'CRA guide to reporting a change in marital status',keep:['Dates of the change and benefit notices','Any custody, support or estate documents that apply'],
   branch:branch('Which change should this plan cover?','After a relationship breakdown, report the separation once you have lived apart for 90 days. The effective date is the first day apart. Living apart for work alone does not count.',
    'Notify the CRA of the death and check which benefit payments must stop or change. The person legally responsible for the estate handles the final return.','We separated','My partner died')});
  if(has('events','separated_divorced'))guide(0.5,'report-separation','/guides/life-events/separated-or-widowed/',{
   title:'Tell the CRA when your relationship ended',why:'A separation or divorce can change child and other benefit payments.',
   step:'For a separation after a relationship breakdown, report it once you have lived apart for 90 days. Give the date you first lived apart. If you divorced, update your status by the end of the following month.',
   source:CRA+'child-family-benefits/update-your-marital-status-canada-revenue-agency.html',sourceLabel:'CRA instructions for changing marital status',keep:['Date you started living apart','Any custody agreement and benefit notices'],
   branch:branch('Have you updated your CRA marital status?','Check the date on the confirmation and review any revised benefit notices. Tell the CRA if a child’s living arrangements changed too.','Update the marital status section in your CRA account when the reporting date applies. Living apart just for work does not count as a separation.','Already updated','Not yet')});
  if(has('events','widowed'))guide(0.5,'report-widowhood','/guides/life-events/separated-or-widowed/',{
   title:'Report the death of your spouse or partner',why:'Benefit payments for you or your children may need to change after the death.',
   step:'Make sure the CRA has the date of death. Update your own marital status by the end of the month after the death.',
   source:CRA+'tax/individuals/life-events/doing-taxes-someone-died/notify-death-date.html',sourceLabel:'CRA instructions for reporting a death',keep:['Date of death and CRA notices','Proof of your authority if you handle the estate'],
   branch:branch('Has the death been reported to the CRA?','Check your benefits notice for changes. The estate’s legal representative handles the final return.','Use the CRA’s reporting guide to find the information you need. Keep a copy of your confirmation and check your own marital status.','Already reported','Not yet')});
  if(has('events','prior'))guide(5.5,'missed-claim','/missed/',{
   title:'Find the tax return with the missed claim',why:'You flagged a possible claim from an earlier year. The year and the tax agency determine how you ask for a change.',
   step:'Find the original return, the tax notice for that year and the receipt or slip. Compare what you filed with what the agency accepted.',
   source:'https://www.canada.ca/en/services/taxes/income-tax/personal-income-tax/after-you-file/change-return.html',sourceLabel:'CRA instructions for changing a return',
   keep:['The original return and the tax notice for that year','Receipts or slips showing the change'],
   branch:branch('What did you find?','When the CRA has assessed the return, check its Change my return or ReFILE options. If the change affects your Quebec return, check Revenu Québec’s separate process too.',
    'Read the reason on the notice. Send any records the agency asks for. If you disagree with its decision, check the deadline to object while discussing the issue.','I missed a claim','The claim was denied')});

  // Provincial child payments can appear with the federal deposit. A separate
  // line on the benefit notice does not imply another application or deposit.
  const localPrograms={
   'ontario-child-benefit':'Find the Ontario child amount on your CRA notice',
   'b-c-family-benefit':'Find the B.C. family amount on your CRA notice',
   'ontario-sales-tax-credit':'Check the sales tax amount on your Ontario Trillium notice',
   'northern-ontario-energy-credit':'Check your Northern Ontario address on form ON-BEN',
   'saskatchewan-low-income-tax-credit':'Check your CRA notice for the Saskatchewan payment',
   'newfoundland-and-labrador-income-supplement':'Check your CRA notice for the provincial income supplement',
   'ontario-seniors-care-at-home-tax-credit':'Gather the medical receipts you paid yourself',
   'ontario-senior-homeowners-property-tax-grant':'Find your Ontario property tax bill and ON-BEN form'
  };
  for(const [slug,title] of Object.entries(localPrograms)){
   const m=M.get(slug);if(!m)continue;
   const details={title,stage:'When you file',step:practicalStep(m.r),why:m.why,more:[...arr(m.r.steps).slice(1),first(m.r.watch_out)].filter(Boolean).join(' ')};
   if(['ontario-child-benefit','b-c-family-benefit'].includes(slug))details.branch=branch('Is your child registered for the Canada child benefit?',
    'Check your CRA child benefit notice for the provincial amount. Both partners should file the returns the payment uses. The provincial and federal amounts can come together.',
    'Apply for the Canada child benefit if you qualify. The CRA also checks the provincial child payment. There is no separate provincial child benefit application.','Already registered','Not yet or unsure');
   add(26,slug,details);
  }
  // Rank explicit events and goals ahead of optional, general checks. All eligible
  // candidates from the questionnaire get a step; display limits belong to the UI.
  const goals=[
   ['education','registered-education-savings-plan-resp',12.5,'Check the education savings plan'],
   ['education','canada-learning-bond',13,'Ask about the education savings bond'],
   ['education','canada-education-savings-grant',13.5,'Ask about a grant on the money you put in'],
   ['education','quebec-education-savings-incentive-qesi',14,'Ask your education plan provider about the Quebec payment'],
   ['home','rrsp-home-buyers-plan',27,'Check whether to use your RRSP for a first home'],
   ['general','tax-free-savings-account-tfsa',19,'Check how much room is left in your TFSA'],
  ];
  for(const [goal,slug,rank,title] of goals){const m=M.get(slug);if(!m||!has('saving',goal))continue;
   add(rank,slug,{title,stage:'Before you put money in',why:m.why,step:practicalStep(m.r)});}
  const lower=['under20','20to35','35to50','under30','30to60'].includes(p.income),older=['65to69','70to71','72plus'].includes(p.age)||has('events','65');
  const topicOrder=(m)=>{
   const r=m.r, tag=arr(r.life_situations),slug=r.slug,local=r.jurisdiction!=='Federal';
   if(slug==='basic-personal-amount')return 100;
   if(p.home==='own'&&tag.includes('homeowner'))return 23;
   if(older&&slug==='age-amount-for-people-65-and-older')return 20;
   if(tag.includes('low_income')&&lower&&local)return 25;
   if(p.care==='yes'&&tag.includes('caregiver'))return local?26:27;
   if(p.disability==='yes'&&tag.includes('disability'))return local?26:28;
   if((has('events','baby')||has('household','kids'))&&tag.includes('family')&&local)return 28;
   if(m.g==='likely')return 29;
   if(local)return 35;
   return m.g==='auto'?70:45;
  };
  for(const m of M.values()){
   const r=m.r,slug=r.slug;
   if(plans.some(x=>x.slug===slug))continue;
   if(slug==='basic-personal-amount'){
    const onlyGeneral=M.size===1&&!plans.length;
    const hasAnswer=present(p);
    add(100,slug,onlyGeneral?{
     title:hasAnswer?'Check the basic personal amount':'Start with the general filing guide',
     generalOnly:true,stage:'General filing guidance',
     why:hasAnswer?'Your answers did not point to a more specific claim in this finder. A common first check is the basic personal amount.':'You have not given enough details to suggest a personal claim. This general filing information is available to everyone.',
     step:'You can edit your answers to choose a situation, or use the CRA guide to check whether you should file a return.',
     value:'There is no personal savings estimate from these answers.',keep:['Your tax slips, if any','Your last tax notice, if you have one'],
     source:OFF.file,sourceLabel:'CRA filing requirements',
     branch:branch('Which starting point fits?','Check the CRA guide for the year you need. Filing may let you receive payments even when you had no income.',
        'Edit your answers to add a situation such as rent, school costs or a new child. Skip any question you do not want to answer.','Check whether to file','Narrow my results')
    }:{title:'Check the basic personal amount on your return',step:practicalStep(r),why:m.why});
    continue;
   }
   const otherTitles={'rdsp-disability-savings-grant-and-bond':'Ask the disability plan provider about grants and bonds','pension-income-splitting':'Compare both returns before splitting pension income','age-amount-for-people-65-and-older':'Check the age amount on your return','child-care-expenses':'Match each child care receipt to the parent who can claim','government-student-loan-interest':'Find the interest statement for your student loan','union-dues-and-mandatory-professional-fees':'Compare your union or professional dues with your pay slip','canada-groceries-and-essentials-benefit':'Check your CRA notice for the groceries and essentials benefit','spousal-rrsp-contributions':'Check whose RRSP limit your deposit uses'};
   const stageByAction={automatic_when_filing:'When you file',enter_on_return:'When you file',apply_separately:'Check the application',open_account:'Before you put money in',business_expense:'Sort your business records'};
   add(topicOrder(m),slug,{title:otherTitles[slug]||r.title,stage:stageByAction[r.action_level]||r.action_display||'When you file',
    why:m.why,step:practicalStep(r),more:[...arr(r.steps).slice(1),first(r.watch_out)].filter(Boolean).join(' ')});
  }
  // Keep all matches for the overview, printout and review. The UI opens three at
  // a time. Use the matcher's income- and household-aware priority for the deck.
  const noOtherGoals=!arr(p.events).some(v=>!['none','unsure'].includes(v))&&!arr(p.saving).some(v=>!['none','unsure'].includes(v))&&p.disability!=='yes'&&p.care!=='yes';
  const priority=x=>{
   if(x.slug==='canada-child-benefit'&&(has('household','kids')||has('events','baby')))return -1;
   if(x.slug==='basic-personal-amount')return 100;
   if(noOtherGoals&&qc&&rent&&!['75to100','100to150','over150'].includes(p.income)&&x.slug==='quebec-solidarity-tax-credit')return 0.75;
   if(noOtherGoals&&has('work','business')&&!job&&!p.home&&['','unsure'].includes(p.income||'')&&x.slug==='business-accounting-and-legal-fees')return 0.75;
   return Number.isFinite(M.get(x.slug)?.rank)?M.get(x.slug).rank:x.rank;
  };
  return plans.sort((a,b)=>priority(a)-priority(b)||a.rank-b.rank).map(({rank,...x})=>{
   if(!x.slug)return {...x,effortGroup:x.id==='guide:missed-claim'?'review':'separate',effort:x.id==='guide:lost-my-job'?'Apply through Service Canada':x.id==='guide:missed-claim'?'Review or change an earlier return':'Update your information with the CRA'};
   const m=M.get(x.slug),r=m.r,displayValue=regionalDisplay(answerValue(m,p,x),p.region);
   return {...x,more:r.slug==='canada-employment-amount'&&p.region==='Quebec'&&Number.isFinite(m.rank)?[x.more,x.value].filter(Boolean).join(' '):x.more,effortGroup:x.generalOnly?'review':(effortGroup[r.action_level]||'review'),displayValue,effort:x.generalOnly?'No application at this step':(effortLabels[r.action_level]||r.action_display||'Review your filing records'),kind:'entry',group:m.g,href:'/breaks/'+encodeURIComponent(x.slug)+'/',value:Number.isFinite(m.rank)?displayValue:(x.value||m.value||''),
    branch:fullBranch(r,p,x)};
  });
 }
 const api=Object.freeze({buildPlan});root.FinderPlan=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
