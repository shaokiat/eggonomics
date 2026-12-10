-- Small egg cartons let the pack picker top up without a second large one.
update public.products set item = 'egg'
where store_id = 'shengsiong' and external_id in ('7fbb43498e9b7eb1050222d2', 'e83fb934d864c5553aee6e0e');
