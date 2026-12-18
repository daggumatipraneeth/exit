-- Agreement version 3: v2 with the company's correct name, "Exit Stocks Broker Private Limited".
-- New agreements take the newest version; ones already signed keep their frozen copy untouched.
insert into agreement_templates (title, body)
select 'Client Trading Agreement v3', replace(body, 'Exit Stock Broker', 'Exit Stocks Broker')
from agreement_templates where version = (select max(version) from agreement_templates);

-- agreements still waiting for a signature move to the new text
update agreements set template_version = (select max(version) from agreement_templates)
where signed_at is null;
