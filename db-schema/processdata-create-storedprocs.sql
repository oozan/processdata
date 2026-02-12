/****** Object:  StoredProcedure [dbo].[Cleanup_ControlValues]    Script Date: 1.10.2020 13.46.16 ******/
SET ANSI_NULLS ON
GO

SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[Cleanup_ControlValues]
AS
BEGIN
    -- SET NOCOUNT ON added to prevent extra result sets from
    -- interfering with SELECT statements.
    SET NOCOUNT ON;

    DECLARE @Deleted_Rows INT;
    SET @Deleted_Rows = 1;
    WHILE (@Deleted_Rows > 0)
      BEGIN
        DELETE TOP (10000) [dbo].[ControlValues] 
        WHERE indexTs <  DATEADD(MINUTE, DATEDIFF(MINUTE, 0, GETDATE() - 30), 0)
      SET @Deleted_Rows = @@ROWCOUNT;
    END

    SELECT @Deleted_Rows
END
GO

CREATE PROCEDURE [dbo].[Cleanup_Metadata]
AS
BEGIN
    -- SET NOCOUNT ON added to prevent extra result sets from
    -- interfering with SELECT statements.
    SET NOCOUNT ON;

    DECLARE @Deleted_Rows INT;
    SET @Deleted_Rows = 1;
    WHILE (@Deleted_Rows > 0)
      BEGIN
        DELETE TOP (10000) [dbo].[Metadata] 
        WHERE indexFrom <  DATEADD(MINUTE, DATEDIFF(MINUTE, 0, GETDATE() - 365), 0)
      SET @Deleted_Rows = @@ROWCOUNT;
    END

    SELECT @Deleted_Rows
END
GO


CREATE PROCEDURE [dbo].[Cleanup_ProcessData]
AS
BEGIN
    -- SET NOCOUNT ON added to prevent extra result sets from
    -- interfering with SELECT statements.
    SET NOCOUNT ON;

    DECLARE @Deleted_Rows INT;
    SET @Deleted_Rows = 1;
    WHILE (@Deleted_Rows > 0)
      BEGIN
        DELETE TOP (10000) [dbo].[ProcessData] 
        WHERE indexTs <  DATEADD(MINUTE, DATEDIFF(MINUTE, 0, GETDATE() - 5), 0)
      SET @Deleted_Rows = @@ROWCOUNT;
    END

    SELECT @Deleted_Rows
END

GO

