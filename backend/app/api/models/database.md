# Database

| Name | Description | Table                     |
| :--- | :--- |:--------------------------|
| `databases` | Container for one or more data sources and views. | note                      |
| `data_sources` | Holds the property schema (columns) and owns the rows. | note_data_source          |
| `data_source_properties` | Column-level schema: property | note_data_source_property |
| `data_source_rows` | Row / page records. Stores all property values as JSONB.  | note                      |
| `database_views` | View configuration: view type, filter, sorts, and layout config.  | note_database_view        |
