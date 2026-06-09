sap.ui.define([
   	"sap/ui/export/library",
    "sap/ui/export/Spreadsheet",

], function(ExportLibrary,Spreadsheet) {
    "use strict";
    const EdmType = ExportLibrary.EdmType;
    return {
        anotherValue: "Hello from module!",
        //Method
        myUtilityFunction: function(message) {
            console.log("In myUtilityFunction() Parameter : -> ", message);
            return message;
        },

	    generateExcelReport : function(arrColNames, excelFileData, strExcelName){

			var newDate = new Date();
			var oDateFormat = sap.ui.core.format.DateFormat.getDateTimeInstance({
				pattern: "yyyyMMdd"
			});
			var subFromDate = oDateFormat.format(newDate);
			var oTimeFormat = sap.ui.core.format.DateFormat.getDateTimeInstance({
				pattern: "HHmmss"
			});
			var subFromTime = oTimeFormat.format(newDate);

			var fileName1 = strExcelName + "_" + subFromDate + "_" + subFromTime;

				const aCols = this.createExcelColumnConfig(arrColNames);
				const oSettings = {
					workbook: {
						columns: aCols,
						hierarchyLevel: "Level",
						sheetName: strExcelName
					},
					dataSource: excelFileData,
					fileName: fileName1,
					worker: false
				 // We need to disable worker because we are using a MockServer as OData Service
				};	
				const oSheet = new Spreadsheet(oSettings);
				oSheet.build().finally(function() {
					oSheet.destroy();
				});

		},

	createExcelColumnConfig: function(arrColumnNames) {
			
			const aCols = [];	
			/*
			var stringArray = ["BillDoc", "CreatedOn", "SalesDoc",
				 "PONumber","NetAmt", "FreightAmt", "TotalAmt"];
			*/
    		arrColumnNames.forEach((element) => {
        		console.log(element); 
				// `element` directly represents each string
				aCols.push({
					label: element,
					property: element,
					type: EdmType.String
				});	

  			  });	

				return aCols;
		},


		//Method
        openAttachmentFile : function (objThis, strFilePath, strFileName ){

            debugger;
            //Call odata method
            sap.ui.core.BusyIndicator.show();
			
			
			var aFilters = [
					new sap.ui.model.Filter("FilePath", 
						sap.ui.model.FilterOperator.EQ, strFilePath),
					new sap.ui.model.Filter("Filename", 
						sap.ui.model.FilterOperator.EQ, strFileName)
				];



            //ODATA Service :  ZSD_SN_INVOICE_LIST_SRV        
			objThis.getOwnerComponent().getModel("modelFileTransfer")		
				.read("/FileDataSet", {
        			filters: aFilters,

					success : function(oData, oResponce) {
                        debugger;
					
                    //~~~~~~~~~~~~~File Display Content START ~~~~~~~~~~~~//
						
                    // Assuming 'base64PDFData' is your Base64 encoded PDF string
                    var base64PDFData   = oData.results[0].Filecontent;
                    //var sMimeType = oData.results[0].MimeType;

                    const decodedData   = atob(base64PDFData); // Decode Base64
                    const byteCharacters = decodedData.split('').map(char => char.charCodeAt(0));
                    const byteArray = new Uint8Array(byteCharacters);
                    const blob = new Blob([byteArray], { type: 'application/pdf' });
                    //const blob = new Blob([byteArray], { type: sMimeType });
                    const url  = URL.createObjectURL(blob);
                    window.open(url, "_blank"   );
						
                    //~~~~~~~~~~~~~File Display Content ~ END END~~~~~~~~~~~//

                    sap.ui.core.BusyIndicator.hide();
                },
                error: function (oError) {
                    debugger;
                    sap.ui.core.BusyIndicator.hide();
                    var data = JSON.stringify(oError);
                    var message = $(oError.response.body).find("message").first().text();
                    //that.onUserMessage(message, "E");
                    result = "S";

                }
        });
    }    //End of Method ... openAttachmentFile()




        //End of Methods...

        };
    });

   