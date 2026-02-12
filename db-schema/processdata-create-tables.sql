SET ANSI_NULLS ON
GO

SET QUOTED_IDENTIFIER ON
GO

CREATE TABLE [dbo].[Authorization](
	[ID] [uniqueidentifier] NOT NULL,
	[user] [nvarchar](500) NOT NULL,
	[from] [datetime] NULL,
	[until] [datetime] NULL,
	[collection] [nvarchar](100) NULL
) ON [PRIMARY]
GO

ALTER TABLE [dbo].[Authorization] ADD  CONSTRAINT [DF_Authorization_ID]  DEFAULT (newid()) FOR [ID]
GO

SET ANSI_NULLS ON
GO

SET QUOTED_IDENTIFIER ON
GO

CREATE TABLE [dbo].[ControlValues](
	[ID] [uniqueidentifier] NOT NULL,
	[tag] [nvarchar](100) NOT NULL,
	[val] [nvarchar](100) NULL,
	[ts] [datetime] NOT NULL,
	[ing] [datetime] NOT NULL,
	[src] [nvarchar](100) NULL,
	[indexTs]  AS (dateadd(minute,datediff(minute,(0),[ts]),(0))),
	[indexIng]  AS (dateadd(minute,datediff(minute,(0),[ing]),(0)))
) ON [PRIMARY]
GO

ALTER TABLE [dbo].[ControlValues] ADD  CONSTRAINT [DF_ControlValues_ID]  DEFAULT (newid()) FOR [ID]
GO

ALTER TABLE [dbo].[ControlValues] ADD  CONSTRAINT [DF_ControlValues_ing]  DEFAULT (getutcdate()) FOR [ing]
GO


SET ANSI_NULLS ON
GO

SET QUOTED_IDENTIFIER ON
GO

CREATE TABLE [dbo].[Metadata](
	[ID] [uniqueidentifier] NOT NULL,
	[tag] [nvarchar](100) NOT NULL,
	[desc_local] [nvarchar](1000) NULL,
	[desc_eng] [nvarchar](1000) NULL,
	[mill] [nvarchar](100) NULL,
	[line] [nvarchar](100) NULL,
	[dep] [nvarchar](100) NULL,
	[dep_desc_local] [nvarchar](1000) NULL,
	[dep_desc_eng] [nvarchar](1000) NULL,
	[source_system] [nvarchar](100) NULL,
	[initial_system] [nvarchar](100) NULL,
	[initial_tag] [nvarchar](100) NULL,
	[transfer_method] [nvarchar](100) NULL,
	[value_type] [nvarchar](100) NULL,
	[unit] [nvarchar](100) NULL,
	[owner] [nvarchar](255) NULL,
	[sample_time] [nvarchar](100) NULL,
	[value_treat] [nvarchar](100) NULL,
	[usage] [nvarchar](1000) NULL,
	[high] [nvarchar](100) NULL,
	[low] [nvarchar](100) NULL,
	[calculations] [nvarchar](1000) NULL,
	[additional_info] [nvarchar](1000) NULL,
	[from] [datetime] NOT NULL,
	[ing] [datetime] NOT NULL,
	[indexFrom]  AS (dateadd(minute,datediff(minute,(0),[from]),(0))),
	[indexIng]  AS (dateadd(minute,datediff(minute,(0),[ing]),(0)))
) ON [PRIMARY]
GO

ALTER TABLE [dbo].[Metadata] ADD  CONSTRAINT [DF_Metadata_ID]  DEFAULT (newid()) FOR [ID]
GO




SET ANSI_NULLS ON
GO

SET QUOTED_IDENTIFIER ON
GO

CREATE TABLE [dbo].[ProcessData](
	[tag] [nvarchar](100) NOT NULL,
	[val] [nvarchar](100) NULL,
	[ts] [datetime] NOT NULL,
	[ing] [datetime] NOT NULL,
	[src] [nvarchar](100) NULL,
	[indexTs]  AS (dateadd(minute,datediff(minute,(0),[ts]),(0))),
	[indexIng]  AS (dateadd(minute,datediff(minute,(0),[ing]),(0)))
) ON [PRIMARY]
GO


ALTER TABLE [dbo].[ProcessData] ADD  CONSTRAINT [DF_ProcessData_ing]  DEFAULT (getutcdate()) FOR [ing]
GO


SET ANSI_NULLS ON
GO

SET QUOTED_IDENTIFIER ON
GO

CREATE TABLE [dbo].[TagCollection](
	[ID] [uniqueidentifier] NOT NULL,
	[collection] [nvarchar](100) NOT NULL,
	[source] [nvarchar](100) NOT NULL,
	[tag] [nvarchar](100) NOT NULL
) ON [PRIMARY]
GO

ALTER TABLE [dbo].[TagCollection] ADD  CONSTRAINT [DF_TagCollection_ID]  DEFAULT (newid()) FOR [ID]
GO


SET ANSI_NULLS ON
GO

SET QUOTED_IDENTIFIER ON
GO

CREATE VIEW [dbo].[vProcessData] AS
SELECT A.*
FROM [dbo].[ProcessData] A
/*
INNER JOIN (
	SELECT tag, ts, MAX(indexIng) AS indexIng
	FROM [dbo].[ProcessData]
	GROUP BY tag, ts) B ON A.tag= B.tag and A.indexIng = B.indexIng
*/
GO


CREATE VIEW [dbo].[vCurrentMetadata]
AS
SELECT 
	tag,
	desc_local,
	desc_eng,
	mill,
	line,
	dep,
	dep_desc_local,
	dep_desc_eng,
	source_system,
	initial_system,
	initial_tag,
	transfer_method,
	value_type,
	unit,
	[owner],
	sample_time,
	value_treat,
	usage,
	high,
	low,
	calculations,
	additional_info,
	[from],
	ing
FROM
(
	SELECT *, ROW_NUMBER() OVER(PARTITION BY tag ORDER BY [indexFrom] DESC) RN
	FROM [dbo].[Metadata]
    WHERE [indexFrom] <= GETUTCDATE()
) T
WHERE T.RN = 1

GO



CREATE VIEW [dbo].[vTagCollections]
AS
SELECT  
	T.[collection],
	T.[source],
    SUBSTRING((  
        SELECT 
            ','''+ C.[tag] + '''' AS [text()]
        FROM 
            [dbo].[TagCollection] C WITH (NOLOCK)
        WHERE 
            C.[collection] = T.[collection] AND
            C.[source] = T.[source]
    FOR XML PATH('') ), 2, 1000000) as taglist
FROM 
    [dbo].[TagCollection] T WITH (NOLOCK)
GROUP BY T.[collection], T.[source]

GO

/*** !! ONLY TO GENERIC DB !! **/

/*

SET ANSI_NULLS ON
GO

SET QUOTED_IDENTIFIER ON
GO

CREATE TABLE [dbo].[Mills](
	[ID] [uniqueidentifier] NOT NULL,
	[code] [nvarchar](10) NULL,
	[name] [nvarchar](100) NULL,
	[division] [nvarchar](50) NULL,
	[data_scope] [nvarchar](500) NULL,
	[data_retention] [nvarchar](500) NULL
) ON [PRIMARY]
GO

ALTER TABLE [dbo].[Mills] ADD  CONSTRAINT [DF_Mills_ID]  DEFAULT (newid()) FOR [ID]
GO

*/