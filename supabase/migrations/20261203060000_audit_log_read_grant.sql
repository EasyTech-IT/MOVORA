-- audit_log hat eine Select-Policy für admin und super_admin, aber kein Tabellenrecht.
-- Ohne GRANT war das Audit-Log über die API für niemanden lesbar. Die Policy begrenzt weiterhin auf Admins.
-- Schreibrechte bleiben bewusst aus: Einträge entstehen nur über write_audit_entry().

grant select on public.audit_log to authenticated;
