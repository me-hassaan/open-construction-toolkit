'use strict';
// Selected factual national retail benchmarks, not city-specific contractor prices.
// Source reports VAT-inclusive prices for October 2026 and is a secondary compilation of GASTAT.
const rateSource='https://kamyeklaf.sa/en/material-prices.php';
const rateDate='2026-10';
const nationalRates=[
 ['Ordinary grey cement 50 kg','bag',15.70,['cement 50 kg','ordinary cement 50kg','grey cement 50 kg']],
 ['Concrete block 150 mm','pcs',1.6733,['black concrete block 15 cm','150mm concrete block']],
 ['Concrete block 200 mm','pcs',1.7294,['black concrete block 20 cm','200mm concrete block']],
 ['Red sand','m3',39.20,[]],
 ['White soft sand','m3',79.30,[]],
 ['Ready-mix concrete normal 250 kg cement','m3',193.30,[]],
 ['Ready-mix concrete normal 350 kg cement','m3',212.30,[]],
 ['Reinforcing steel 12 mm','t',3133.20,['12mm rebar','rebar 12 mm']],
 ['Reinforcing steel 16 mm','t',3136.20,['16mm rebar','rebar 16 mm']],
 ['Electrical wire 2.5 mm²','m',1.50,['wire 2.5 mm2']],
 ['Electrical wire 4 mm²','m',2.20,['wire 4 mm2']],
 ['Electrical wire 6 mm²','m',3.40,['wire 6 mm2']]
].map(([description,unit,rate,aliases])=>({country:'Saudi Arabia',city:'*',currency:'SAR',description,unit,rate,aliases,source:'October 2026 KSA national material benchmark (VAT included; secondary GASTAT compilation)',url:rateSource,date:rateDate,taxBasis:'inclusive'}));
const automationCatalog={
 s71200:{name:'Siemens SIMATIC S7-1200 (classic)',cpu:'CPU 1215C DC/DC/DC (6ES7215-1AG40-0XB0 example): 14 DI, 10 DO, 2 AI, 2 AO; confirm signal types and current lifecycle.',cpuSource:'https://sieportal.siemens.com/en-eg/products-services/10045648',io:'SM 1221 DI / SM 1222 DQ / SM 1231 AI / SM 1232 AQ — verify exact CPU generation, module variant and limits.',software:'TIA Portal / STEP 7 Basic or Professional as required',network:'PROFINET / Ethernet; protocol options depend on CPU',hmi:'MTP400 / MTP700 / MTP1000 / MTP1200 Unified Basic (4.3 / 7 / 10.1 / 12.1 in). Screen size and runtime licensing depend on application.',scada:'WinCC Unified PC Runtime or appropriate WinCC generation; check drivers and licenses.',source:'https://cache.industry.siemens.com/dl/files/302/109977302/att_1307432/v1/s71200_system_manual_en-US.pdf',hmiSource:'https://support.industry.siemens.com/cs/attachments/109977042/HWUnifiedBasicPanelsenUS_en-US.pdf'},
 s71500:{name:'Siemens SIMATIC S7-1500',io:'S7-1500 central I/O or ET 200MP / ET 200SP distributed I/O with compatible interface modules and base units.',software:'TIA Portal / STEP 7 Professional',network:'PROFINET; other networks via supported interfaces',hmi:'SIMATIC Unified Basic or Comfort panels; select screen, connections and tag capacity.',scada:'WinCC Unified PC Runtime or compatible WinCC SCADA system; verify versions and licenses.',source:'https://www.siemens.com/en-us/products/simatic/et-200mp/',hmiSource:'https://support.industry.siemens.com/cs/attachments/109977042/HWUnifiedBasicPanelsenUS_en-US.pdf'},
 m241:{name:'Schneider Electric Modicon M241',cpu:'TM241CE24T: 24 V DC supply, 14 digital inputs and 10 PNP transistor outputs, no onboard analog I/O in this example.',cpuSource:'https://download.se.com/files?p_Doc_Ref=TM241CE24T_DATASHEET_WW_en-WW',io:'TM3 digital, analog and mixed I/O; confirm expansion limit, supply budget and signal type in Machine Expert.',software:'EcoStruxure Machine Expert',network:'Ethernet, serial, CANopen options vary by controller',hmi:'Harmony ST6 / STM6 using Operator Terminal Expert; verify selected driver and firmware.',scada:'Evaluate a compatible SCADA using supported protocols; check communications and runtime licenses.',source:'https://www.se.com/us/en/product-range/62129-modicon-m241-micro-plc/',hmiSource:'https://www.se.com/sa/en/product-range/62621-ecostruxure-operator-terminal-expert/'},
 compact:{name:'Allen-Bradley CompactLogix 5380',io:'5069 Compact 5000 I/O, local or EtherNet/IP distributed; confirm specific controller limits and module compatibility.',software:'Studio 5000 Logix Designer',network:'EtherNet/IP',hmi:'PanelView 5510 supports CompactLogix 5380 over EtherNet/IP. Verify controller firmware, terminal model, licensing and display size.',scada:'Evaluate compatible FactoryTalk visualization and supported communications; check versions.',source:'https://www.rockwellautomation.com/en-us/products/hardware/i-o/5069-compact-5000-i-o.html',hmiSource:'https://literature.rockwellautomation.com/idc/groups/literature/documents/um/2715p-um001_-en-p.pdf'}
};
