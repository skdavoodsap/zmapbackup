sap.ui.define([
    "sap/ui/core/mvc/Controller",
	"sap/m/MessageBox",
    "sap/m/MessageToast",
	"sap/ui/model/json/JSONModel",
	"sap/ui/core/Fragment",
	"sap/ui/unified/FileUploaderParameter",
	"zmapbackup/utils/MapBackupUtility"
],
function (Controller,MessageBox,  MessageToast, JSONModel, Fragment, FileUploaderParameter, MapBackupUtility) {
    "use strict";

    return Controller.extend("zmapbackup.controller.MapBackupHome", {
        onInit: function () {
            //Setting From Date and To Date in Selection Screen - 30Apr2026

			var userIDPortal = "";

			if(jQuery.sap.getUriParameters().get("epuser") != null){    
                userIDPortal = jQuery.sap.getUriParameters().get("epuser").toUpperCase();
                //this.initRead(userIDPortal);
            }
            else{
                console.log("EPUSER is null");
            } 

			var oLocalModel = new JSONModel({
				userID : userIDPortal,
                userType: ""
            });
            this.getView().setModel(oLocalModel, "modelLocal");

			this.initializeDate();
            this.initializeSetup();	  
			//Setting Table row count
            var oTable = this.getView().byId("idMapBackupTable");
            oTable.setVisibleRowCountMode(sap.ui.table.VisibleRowCountMode.Fixed);
			oTable.setVisibleRowCount(8);           
			
        },

        initializeDate : function () {

			var oView = this.getView();
			oView.byId("idToDate").setDateValue(new Date(2026, 1, 28));
			oView.byId("idFromDate").setDateValue(new Date(2026, 1, 1));

			/*
			//Do not delete below Code
			oView.byId("idToDate").setDateValue(new Date());
			var today = new Date();
			console.log(" Date to TODAY  : "+ today.getDate());
			var dateLimit = new Date(new Date().setDate(today.getDate() - 30));			
			oView.byId("idFromDate").setDateValue(dateLimit);	
			*/
				
		},

        onSelectChkBox: function (oEvent) {
            var oCB = oEvent.getSource();
            var sId = oCB.getId();
            var bSelected = oEvent.getParameter("selected"); // true/false

            // Handle based on checkbox
            if (sId.includes("cbAudited")) {
                MessageToast.show("Audited changed to: " + bSelected);
            } else if (sId.includes("cbMissAttach")) {
                MessageToast.show("Missing Attachments changed to: " + bSelected);
            } else if (sId.includes("cbMarkComplete")) {
                MessageToast.show("Marked as Complete changed to: " + bSelected);
            }			

        },

		getyyyyMMddDate: function(inputDate){
			//debugger;
			var oInputDateFormat = sap.ui.core.format.DateFormat.getDateInstance({
			pattern: "MMM dd, yyyy" // Note: Use 'yyyy' for year, not 'YYYY'
			});
			var oOutputDateFormat = sap.ui.core.format.DateFormat.getDateInstance({
				pattern: "yyyyMMdd"
			});
			var strDate = "";

			console.log(" BASE BASE  Date : "+ inputDate);
			var oDate = oInputDateFormat.parse(inputDate);
			strDate = oOutputDateFormat.format(oDate);
			console.log(" sOutputDate Date : "+ strDate);

			return strDate;

		},

		 onPressApply: function (oEvent) {

			var strAudited = "";
			var strMissAttach = "";
			var strMarkComplete = "";
			var oCBAudited = this.getView().byId("cbAudited");
			var oCBMissAttach = this.getView().byId("cbMissAttach");
			var oCBMarkComplete = this.getView().byId("cbMarkComplete");

			// Verify the status
			if (oCBAudited.getSelected()) {
				strAudited = "X";
			} 
			if (oCBMissAttach.getSelected()) {
				strMissAttach = "X";
			} 
			if (oCBMarkComplete.getSelected()) {
				strMarkComplete = "X";
			} 

			var oInputDateFormat = sap.ui.core.format.DateFormat.getDateInstance({
				pattern: "MMM dd, yyyy" // Note: Use 'yyyy' for year, not 'YYYY'
			});
			var oOutputDateFormat = sap.ui.core.format.DateFormat.getDateInstance({
				pattern: "yyyyMMdd"
			});

			var objView = this.getView();
			//From Date
			var strFromDate  = objView.byId("idFromDate").getValue();
			console.log(" BASE BASE  FromDate : "+ strFromDate);
			var oDate = oInputDateFormat.parse(strFromDate);
			strFromDate = oOutputDateFormat.format(oDate);
			console.log(" sOutputDate FromDate : "+ strFromDate);

			//To Date
			var strToDate    = objView.byId("idToDate").getValue()
			oDate = oInputDateFormat.parse(strToDate);
			strToDate = oOutputDateFormat.format(oDate);

			this.getAttach_LOG(strAudited, strMissAttach, strMarkComplete );
		
		 },

        initializeSetup: function () {


			//let objModel = new sap.ui.model.odata.v2.ODataModel("/sap/opu/odata/sap/ZSD_MAP_ATTACH_LOG_SETUP_SRV/",{ useBatch: false } );
			var that = this;
			
			//objModel.read("/CustomerListSet", {				
			this.getOwnerComponent().getModel("modelLogSetup").read("/UserSetupSet", {	
				urlParameters: {
					"$expand": "CustomerListSet"
				},
				success: function (oData) {
					debugger;
                   
					//var oGlobMod1 = that.getView().getModel("LocalModel");
					let resultsLength = oData.results[0].CustomerListSet.results.length;
					let sUserType = oData.results[0].UserType;
					if(sUserType){
						that.getView().getModel("modelLocal").setProperty("/userType", sUserType);
					}
					let sFilePath = oData.results[0].FilePath;
					if(sFilePath){
						that.getView().getModel("modelLocal").setProperty("/filePath", sFilePath);
					}

					//let resultsLength = oData.results.length;
					if (resultsLength > 0) {							
							var customerList = [];

							console.log("Length : " + resultsLength);							
							for (var i = 0; i < resultsLength; i++) {
								let strCustomer =  oData.results[0].CustomerListSet.results[i].Customerno;
								if(strCustomer){
									customerList.push( strCustomer	);
								}
							}	
						
							console.log(" ==>  " + JSON.stringify(customerList));							

							var modelCustomer = new JSONModel({"CustomerList" : customerList });
							that.getView().setModel(modelCustomer,"modelCustomer");	
							
							var strAudited, strMissAttach, strMarkComplete;							
							strAudited = "";
							strMissAttach = "X";
							strMarkComplete = "";
							that.arrCustomer = customerList;
							
						}

						that.getAttach_LOG(strAudited, strMissAttach, strMarkComplete );
	
						//debugger;
						sap.ui.core.BusyIndicator.hide();						
						//that.applyFilter("1800");
                       
				},
				error: function (oError) {
					debugger;
					sap.ui.core.BusyIndicator.hide();
					var data = JSON.stringify(oError);
					var errMsg = oError.message + "  " + oError.statusCode + " " + oError.statusText;
					MessageBox.error("" + errMsg);
				}
			});		
		},

		getAttach_LOG : function (sAudited, sMissAttach, sMarkComplete ) {	
			
			//debugger;
			var objView = this.getView();

			var strFromDate  = objView.byId("idFromDate").getValue();
			var strToDate    = objView.byId("idToDate").getValue();

			//strFromDate = this.getyyyyMMddDate(strFromDate);
			//strToDate = this.getyyyyMMddDate(strToDate);
			
			//Calling ODATA Service
			var inputAttachGET = {
				"IvKey1": "GET_LOG",			
				ItSearchParamSet : [],
				"EtFileAttachSet":[ ],
				"EtReturnSet":[ ]
			};			
			
			inputAttachGET.ItSearchParamSet.push({
				"Property":"ORDERREF_DATE",
				"Sign":"I",
				"Option":"BT",
				//"Low":"20251101",
				//"High":"20260101"
				"Low":strFromDate,
				"High":strToDate
			   
			});
			
			var aCustomer = this.arrCustomer;
			if(aCustomer) {
				for(var i =0; i< aCustomer.length; i++){
					console.log("Cust "+i+ " -  " + aCustomer[i]);

					inputAttachGET.ItSearchParamSet.push({
					"Property":"DEALER",
					"Sign":"I",
					"Option":"EQ",
					//"Low":aCustomer[i],
					"Low":"",
					"High":""	   
				});

				}		
			}
			inputAttachGET.ItSearchParamSet.push({
				"Property":"AUDITED",
				"Sign":"I",
				"Option":"EQ",
				"Low":sAudited,
				"High":""
				  
			});

			inputAttachGET.ItSearchParamSet.push({
				"Property":"MARKED_COMPLETE",
				"Sign":"I",
				"Option":"EQ",
				"Low":sMarkComplete,
				"High":""				  
			});
			
			inputAttachGET.ItSearchParamSet.push({
				"Property":"MISS_FILE",
				"Sign":"I",
				"Option":"EQ",
				"Low":sMissAttach ,
				"High":""			  
			});

			inputAttachGET.ItSearchParamSet.push({
				"Property":"USER",
				"Sign":"I",
				"Option":"EQ",
				"Low": "" ,
				"High":""			  
			});

			//****  DO NOT delete below console log  */
			//console.log("inputAttachGET ==>  " + JSON.stringify(inputAttachGET) );
			debugger;
			sap.ui.core.BusyIndicator.show();
			let objModel = new sap.ui.model.odata.v2.ODataModel("/sap/opu/odata/sap/ZSD_MAP_ATTACH_LOG_GET_SRV/" );
			var that = this;
				
			//objModel.read("/GetAttachLogSet", {	
		objModel.create("/GetAttachLogSet", inputAttachGET , {
				async : false,					
							
			success: function (oData, oResponce) {
				debugger;

				console.log("ODATA success: >>  " +  oData);	
				let blnErrorMsg = false;
				let tableModel = new JSONModel();
				let dropdownModel = new JSONModel();
				let eccModel = new JSONModel();
				let strFileName = "";
				let strLOGStatus ="";
				let strSAPIcon = "";
				let strbtnText = "";
				var oDisplayDateFormat11 = sap.ui.core.format.DateFormat.getDateInstance({
						pattern: "MMM dd, yyyy"
					});

				var tempDate;
				var sDisplayMsg = "";
				//Below code to display Error message -  05May2026
				if (oData.EtReturnSet.results.length === 1) {
					var sMsgType = oData.EtReturnSet.results[0].Type;
					sDisplayMsg = oData.EtReturnSet.results[0].Message;
					if(sMsgType === "E"){
						blnErrorMsg = true;
						MessageBox.error(sDisplayMsg);
					}
				}	

			if(oData.EtFileAttachSet){
				console.log("EtFileAttachSet-length >>>>   " + oData.EtFileAttachSet.results.length);
				var intLength = oData.EtFileAttachSet.results.length;	
				if (intLength > 0 && blnErrorMsg === false) {						
					var arrAttachLOGInfo = [];
					var arrDropDown = [];
					var strDropDownValue = "";
					var blnMissingAttachment = false;
					debugger;
					for (var i = 0; i < intLength; i++) {
						//console.log("Dealer Info ==>" + oData.EtFileAttachSet.results[i].Dealer);							
						
						strFileName = oData.EtFileAttachSet.results[i].FileName;
						
						tempDate = oData.EtFileAttachSet.results[i].OrderDate;
						if(tempDate){
							tempDate = oDisplayDateFormat11.format(tempDate);
						}
						else{
							tempDate ="";
						}	
						blnMissingAttachment = false;
						
						if(oData.EtFileAttachSet.results[i].Audited === "X" ){
							strLOGStatus = "Audited"; 
							strSAPIcon = "sap-icon://accept";
						}
						else if(strFileName === ""){
							strLOGStatus = "Missing Attachment";
							strSAPIcon = "sap-icon://sys-cancel";
							blnMissingAttachment = true;
							strbtnText = "Set as Complete";
						}
						else if(oData.EtFileAttachSet.results[i].Audited === "" ){
							strLOGStatus = "Not Audited"; 
							strSAPIcon = "sap-icon://alert";
							strbtnText = "Set as Audited";
						}
						else if(oData.EtFileAttachSet.results[i].Status === "X" ){
							strLOGStatus = "Completed"; 
							strSAPIcon = "sap-icon://accept";
						}	
						var strFileIcon;
						if(strFileName != ""){							
							strFileIcon = "sap-icon://attachment";							
						}	
						else {
							strFileIcon = "";
						}

						arrAttachLOGInfo.push({
							"Status": strLOGStatus,
							"SAPIcon": strSAPIcon,
							"PO": oData.EtFileAttachSet.results[i].DealerPo,
							"Created": tempDate,
							"Dealer": oData.EtFileAttachSet.results[i].Dealer,
							"ShipTo": oData.EtFileAttachSet.results[i].ShiptoAddr,
							"Seqnbr": oData.EtFileAttachSet.results[i].Seqnbr,
							"Contract": oData.EtFileAttachSet.results[i].Contract,
							"EndUser": oData.EtFileAttachSet.results[i].EndUserAddr,
							"EndCustomer": oData.EtFileAttachSet.results[i].EndCustAddr,
							"Comments": oData.EtFileAttachSet.results[i].Comments,	
							"FileName": oData.EtFileAttachSet.results[i].FileName,							
							"fileIcon": strFileIcon,
							"MissingAttachment" : blnMissingAttachment,
							"buttonText": strbtnText
						});

						strDropDownValue = oData.EtFileAttachSet.results[i].DealerPo 
											+ " - "
											+ oData.EtFileAttachSet.results[i].EndUserAddr;
						arrDropDown.push({	
							"key" : oData.EtFileAttachSet.results[i].DealerPo,						
							"Desc": strDropDownValue							
						});
					}		
					
					tableModel = new JSONModel({"AttachLOGCollection" : arrAttachLOGInfo });
					dropdownModel = new JSONModel({"DropdownCollection" : arrDropDown });

					eccModel =  new JSONModel(oData.EtFileAttachSet);
				}
				else {
					console.log("NO DATA >>>>>>>");					
				}

			}

					//END
					sap.ui.core.BusyIndicator.hide();					
					//console.log("aCustomers :" + aCustomers.toString);
					that.getView().setModel(tableModel, "modelAttachLOG");
					that.getView().setModel(dropdownModel, "modelDropDown");
					that.getView().setModel(eccModel, "modelBasicData");

					sap.ui.core.BusyIndicator.hide();
            },
				error: function (oError) {
					debugger;
					sap.ui.core.BusyIndicator.hide();
					var data = JSON.stringify(oError);
					var errMsg = oError.message + "  " + oError.statusCode + " " + oError.statusText;
					MessageBox.error("" + errMsg);
				}
			});		
			

		},     
		
		//Start OnClick Execution *************** */

	 	onImagePress: function(oEvent) {

			debugger;
                
                var oImage = oEvent.getSource();
                // Get the binding context of the Link to access the row data
                var oBindingContext = oImage.getBindingContext("modelAttachLOG");				
				
				var oSelectedRowData = oBindingContext.getObject();
							
				//this._openDialogWithData(oSelectedRowData);
				
				// Create dialog lazily
                if (!this._oDialog) {
                    Fragment.load({
                        id: this.getView().getId(), // Optional: prefix IDs within the fragment
                        name: "zmapbackup.view.Audit", // Path to your fragment file
                        controller: this // Pass the current controller for event handling
                    }).then(function (oDialog) {
						debugger;
                        this._oDialog = oDialog;
                        this.getView().addDependent(this._oDialog); // Add to view's dependents
				
						var oDialogModel = new sap.ui.model.json.JSONModel(oSelectedRowData);	
						//this._oDialog.setModel(oDialogModel,"modelDialog");
						this.getView().setModel(oDialogModel,"modelDialog");
                        this._oDialog.open();

                    }.bind(this));
                } else {
                    console.log("Test LINK ELSE in Dialog ... !!  ");
					debugger;
					
					var oDialogModel = new sap.ui.model.json.JSONModel(oSelectedRowData);						
					//this._oDialog.setModel(oDialogModel,"modelDialog");
					this.getView().setModel(oDialogModel,"modelDialog");
					this._oDialog.open();
                }    
            },


		onCancelEdit: function () {
            var oDialog = this.byId("editDialog");
            // If using two-way binding, you might need to revert changes if the model was directly updated
            // For simple cases, just closing the dialog is sufficient if changes are only applied on "Update"
            oDialog.close();
        },

		//End onImagePress() ******************//
 		onSaveChanges: function (oEvent) {

            //MessageBox.show("Button clicked!");

			//var that = this;

			var oDialogModel = this.getView().getModel("modelDialog");
			//console.log("Model Row Info ==>  " + JSON.stringify(oDialogModel) );


			 var oTextArea = this.getView().byId("idTextComments");
    		 var sComments = oTextArea.getValue();	


			var sDealer = this.getView().getModel("modelDialog").oData.Dealer;
			var sPO = this.getView().getModel("modelDialog").oData.PO;
			var sSeqnbr = this.getView().getModel("modelDialog").oData.Seqnbr;


			var sUserType = this.getView().getModel("modelLocal").getProperty("/userType");
			var sUserID = this.getView().getModel("modelLocal").getProperty("/userID");
			//var sDealer = oModel.getProperty("/IsFileAttach/Dealer");
			console.log("Dealer and PO  " +  sDealer + "  " + sPO);
			//Calling ODATA Service
			var inputAttachPUT = {
					"IvUserType": sUserType,
					"IsFileAttach": {
						"Mandt": "",
						"Dealer": sDealer,
						"DealerPo": sPO,
						"Seqnbr": sSeqnbr,
						"Audited": "X",
						"AuditedBy": sUserID,
						"Comments": sComments,
						"Status": ""
					}
				}

						//****  DO NOT delete below console log  */
			console.log("inputAttachPUT ==>  " + JSON.stringify(inputAttachPUT) );
			debugger;
			sap.ui.core.BusyIndicator.show();
			let objModel = new sap.ui.model.odata.v2.ODataModel("/sap/opu/odata/sap/ZSD_MAP_ATTACH_LOG_PUT_SRV/" );
			var that = this;
				
			//objModel.read("/GetAttachLogSet", {	
		objModel.create("/FileAttachSet", inputAttachPUT , {
				async : false,					
							
			success: function (oData, oResponce) {
				debugger;

				console.log("ODATA success: >>  " +  oData);	

				//this._oDialog.open();

				let blnErrorMsg = false;
				let tableModel = new JSONModel();
				let dropdownModel = new JSONModel();
				let eccModel = new JSONModel();
				let strFileName = "";
				that._oDialog.close();
				MessageBox.show("Comments saved successfully.");

				 var oTable1 = that.getView().byId("idMapBackupTable");
    			 oTable1.getBinding("rows").refresh(); 
				 that.getAttach_LOG("X", "", ""); // Refresh the table data after saving comments

					//END
					sap.ui.core.BusyIndicator.hide();					
					//console.log("aCustomers :" + aCustomers.toString);
					//that.getView().setModel(tableModel, "modelAttachLOG");
					//that.getView().setModel(dropdownModel, "modelDropDown");
					//that.getView().setModel(eccModel, "modelBasicData");

					//sap.ui.core.BusyIndicator.hide();
            },
				error: function (oError) {
					debugger;
					sap.ui.core.BusyIndicator.hide();
					var data = JSON.stringify(oError);
					var errMsg = oError.message + "  " + oError.statusCode + " " + oError.statusText;
					MessageBox.error("" + errMsg);
				}
			});	


        },


		//FILE UPLOAD - START ************************

		 handleUploadComplete: function(oEvent) {
			debugger;
			console.log("Method 22 -- handleUploadComplete() called...!!");
			var oFileUploader = oEvent.getSource();
			var sResponse = oEvent.getParameter("response");
			var sFilename = oEvent.getParameter("fileName");

			var modelFTransfer = this.getOwnerComponent().getModel("modelFileTransfer");
			var oView = this.getView();

			MessageBox.show("Upload complete for file: " + sFilename + "\nResponse: " + sResponse);

			debugger;
            if(oEvent.mParameters.status == 201)
            {
                    this.fileUploadComplete();
            }


		},

		handleUploadPress: function() {
			debugger
			console.log("Method 11 -- handleUploadPress() called...!!");
			var oFileUploader = this.byId("idFileUploader");
			if (!oFileUploader.getValue()) 
			{	
				MessageBox.error("Please select file for upload...!!");
				return;
			}
			// Add CSRF Token
			/*
			var oHeaderToken = new FileUploaderParameter({
				name: "x-csrf-token",
				value: this.getView().getModel().getSecurityToken()
			});
			oFileUploader.addHeaderParameter(oHeaderToken);
			oFileUploader.upload();

			*/
			
 			debugger;

			var fileUploadModel = this.getOwnerComponent().getModel("modelFileUpload");
			var oView = this.getView();

			var oSelectedItem = this.byId("idSelectPO").getSelectedItem();
			
			if(oSelectedItem){

				oView.byId("idFileUploader").setModel(fileUploadModel);
				fileUploadModel.refreshSecurityToken();
				var gethead = fileUploadModel.getHeaders()['x-csrf-token'];
				oView.byId("csrfId").setValue(gethead);
				var ofileName = oFileUploader.getValue();
				oView.byId("oDocName").setValue(ofileName);
				sap.ui.core.BusyIndicator.show();
				oFileUploader.upload();
			}
			else{
				MessageBox.error("Please select a PO from dropdown before uploading the file.");
			}

		},
		fileUploadComplete : function() {
			debugger;
			sap.ui.core.BusyIndicator.hide();
			MessageBox.show("File upload completed successfully.");
		},

		//FILE UPLOAD - END ************************

		onMapBackupExcelExport: function(oEvent) {			
			
			//******************************* */
			//SHAIKD New Method - 18MayNov2025

			//var sMsg = MyUtilityModule.myUtilityFunction("Welcome to Utility -->>  MapBackup")
			//console.log("Return : -> ", sMsg);
			 
			//var blnExcelNOData = false;
			var flagExcelData = false;
			var that = this;
			debugger;

			var arrColumns = ["Status", "PO", "Created", "Dealer", "ShipTo",
				 "Contract","EndUser", "EndCustomer", "Comments"];

			var modelExcel = that.getView().getModel("modelAttachLOG");
			if(modelExcel){	
				debugger;	
				
				var excelData = modelExcel.getData().AttachLOGCollection;
				var modLength = excelData.length;	
				if(modLength>0){

					MapBackupUtility.generateExcelReport(arrColumns, excelData, "MapBackup");
					flagExcelData = true;				
					
				}			
			}		

		if(!flagExcelData){
			MessageBox.error("Excel export is not possible because no data to export.");
		}
		}, // End of onExcelExport()	

		onPressOpenFile: function(oEvent) {

			debugger;
			// Get the source of the event (the Link control)
			var oLink = oEvent.getSource();
			// Get the binding context of the Link to access the row data
			var oBindingContext = oLink.getBindingContext("modelAttachLOG");		
			
			var oSelectedRowData = oBindingContext.getObject();
			var sFilePath = this.getView().getModel("modelLocal").getProperty("/filePath");
			console.log("oSelectedRowData  FileName :" + oSelectedRowData.FileName);

			console.log("FilePath  ==>  " + sFilePath );
			sFilePath = "/sec_iaq/SCQ/MAPaudit/";
			MapBackupUtility.openAttachmentFile( this, sFilePath, oSelectedRowData.FileName );

		}

		//END of Controller*******************************

    });
});
