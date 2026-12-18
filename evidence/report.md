# corporate.target.com JobPosting markup: what the pages serve today

Captured 2026-12-18T14:50:54.449Z from the public pages, plain GET, no account.

| req | title | region as served | geo | errors |
| --- | --- | --- | --- | --- |
| R0000452402 | Sr Operations Research Scientist | Karnataka | 13.041938000, 77.619796000 | description contains HTML-escaped markup (consumers show "&lt;p&gt;" as text) |
| R0000482679 | Engineer - Target India | Karn&#x101;taka | 12.863059000, 76.471949000 | description contains HTML-escaped markup (consumers show "&lt;p&gt;" as text); jobLocation.address.addressRegion contains escaped characters (Karn&#x101;taka); jobLocation.geo is 126 km from the Manyata Embassy Business Park office |
| R0000476430 | Capability Lead Planning &amp; Inventory Management | Karnataka | 13.041938000, 77.619796000 | description contains HTML-escaped markup (consumers show "&lt;p&gt;" as text) |
| R0000476565 | Lead Engineer - Target India | Karnataka | 13.041938000, 77.619796000 | description contains HTML-escaped markup (consumers show "&lt;p&gt;" as text) |
| R0000476594 | Sr Engineer TP | Karnataka | 12.863059000, 76.471949000 | description contains HTML-escaped markup (consumers show "&lt;p&gt;" as text); jobLocation.geo is 126 km from the Manyata Embassy Business Park office |
| R0000387028 | Lead Engineer- Backend | Karnataka | 13.041938000, 77.619796000 | description contains HTML-escaped markup (consumers show "&lt;p&gt;" as text) |
| R0000477714 | Principal Engineer - Target India | Karn&#x101;taka | 12.863059000, 76.471949000 | description contains HTML-escaped markup (consumers show "&lt;p&gt;" as text); jobLocation.address.addressRegion contains escaped characters (Karn&#x101;taka); jobLocation.geo is 126 km from the Manyata Embassy Business Park office |
| R0000483032 | Apprentice - Technology | Karn&#x101;taka | 12.863059000, 76.471949000 | description contains HTML-escaped markup (consumers show "&lt;p&gt;" as text); jobLocation.address.addressRegion contains escaped characters (Karn&#x101;taka); jobLocation.geo is 126 km from the Manyata Embassy Business Park office |
| R0000470025 | Food and Beverage , Starbucks, Deli, Bakery (T2193) | Minnesota | 45.136208000, -93.474429000 | description contains HTML-escaped markup (consumers show "&lt;p&gt;" as text) |
| R0000470033 | Overnight Inbound (Stocking) (T2193) | Minnesota | 45.136208000, -93.474429000 | description contains HTML-escaped markup (consumers show "&lt;p&gt;" as text) |

## Description, first 180 characters as served

- **R0000452402**: `&lt;p&gt;&lt;b&gt;&lt;span&gt;Role- Senior Operations Research Scientist &#x2013; Supply Chain Network Optimization&lt;/span&gt;&lt;/b&gt;&lt;/p&gt;&lt;p&gt;&lt;b&gt;Target&lt;/b&g`
- **R0000482679**: `&lt;p&gt;&lt;b&gt;About us:&lt;/b&gt;&lt;/p&gt;&lt;p&gt;Working at Target means helping all families discover the joy of everyday life. We bring that vision to life through our val`
- **R0000476430**: `&lt;p&gt;&lt;b&gt;About us:&lt;/b&gt;&lt;/p&gt;&lt;p&gt;As a Fortune 50 company with more than 400,000 team members worldwide, Target is an iconic brand and one of America&amp;#39;`
- **R0000476565**: `&lt;p&gt;&lt;b&gt;About Us:&#x202F;&lt;/b&gt; &lt;/p&gt;&lt;p&gt;As a Fortune 50 company with more than 400,000 team members worldwide, Target is an iconic brand and one of America`
- **R0000476594**: `&lt;p&gt;&lt;b&gt;About Us:&lt;/b&gt;&lt;br&gt;&lt;/p&gt;&lt;p&gt;As a Fortune 50 company with more than 4000,000 team members worldwide, Target is an iconic brand and one of Ameri`
- **R0000387028**: `&lt;p&gt;&lt;b&gt;About Us:&lt;/b&gt; As a Fortune 50 company with more than 400,000 team members worldwide, Target is an iconic brand and one of America&amp;#39;s leading retailer`
- **R0000477714**: `&lt;p&gt;&lt;span&gt;About us&lt;/span&gt;&lt;/p&gt;&lt;p&gt;&lt;span&gt;As a Fortune 50 company with more than 400,000 team members worldwide, Target is an iconic brand and one of`
- **R0000483032**: `&lt;p&gt;&lt;b&gt;JOIN US AS APPRENTICE - Tech&lt;/b&gt;&lt;/p&gt;&lt;p&gt;&lt;b&gt;About Target&lt;/b&gt;&lt;/p&gt;&lt;p&gt;As a Fortune 50 company with more than 400,000 team mem`
- **R0000470025**: `&lt;p&gt;Starting Hourly Rate / Salario por Hora Inicial: $17.75 USD per hour&lt;/p&gt;&lt;div&gt;&lt;div&gt;&lt;div&gt;&lt;div&gt;&lt;p&gt;&lt;b&gt;&lt;span&gt;ALL ABOUT TARGET&lt`
- **R0000470033**: `&lt;p&gt;Starting Hourly Rate / Salario por Hora Inicial: $17.75 USD per hour&lt;/p&gt;&lt;div&gt;&lt;div&gt;&lt;div&gt;&lt;p&gt;&lt;b&gt;&lt;span&gt;ALL ABOUT TARGET&lt;/span&gt;&`

## The same field after the fix

- **R0000452402**: `<p><b><span>Role- Senior Operations Research Scientist – Supply Chain Network Optimization</span></b></p><p><b>Target</b></p><p>As a Fortune 50 company with more than 400,000 team `
- **R0000482679**: `<p><b>About us:</b></p><p>Working at Target means helping all families discover the joy of everyday life. We bring that vision to life through our values and culture. <a href="http`
- **R0000476430**: `<p><b>About us:</b></p><p>As a Fortune 50 company with more than 400,000 team members worldwide, Target is an iconic brand and one of America's leading retailers. <span><span>Joini`
- **R0000476565**: `<p><b>About Us: </b> </p><p>As a Fortune 50 company with more than 400,000 team members worldwide, Target is an iconic brand and one of America's leading retailers. At Target, we h`
- **R0000476594**: `<p><b>About Us:</b><br></p><p>As a Fortune 50 company with more than 4000,000 team members worldwide, Target is an iconic brand and one of America's leading retailers.</p><p>Workin`
- **R0000387028**: `<p><b>About Us:</b> As a Fortune 50 company with more than 400,000 team members worldwide, Target is an iconic brand and one of America's leading retailers. At Target, we have a ti`
- **R0000477714**: `<p><span>About us</span></p><p><span>As a Fortune 50 company with more than 400,000 team members worldwide, Target is an iconic brand and one of America's leading retailers. Workin`
- **R0000483032**: `<p><b>JOIN US AS APPRENTICE - Tech</b></p><p><b>About Target</b></p><p>As a Fortune 50 company with more than 400,000 team members worldwide, Target is an iconic brand and one of A`
- **R0000470025**: `<p>Starting Hourly Rate / Salario por Hora Inicial: $17.75 USD per hour</p><div><div><div><div><p><b><span>ALL ABOUT TARGET</span></b><span> </span></p></div><div><p><span><span>Wo`
- **R0000470033**: `<p>Starting Hourly Rate / Salario por Hora Inicial: $17.75 USD per hour</p><div><div><div><p><b><span>ALL ABOUT TARGET</span></b><span> </span></p><div><div><p><span><span>Working `
