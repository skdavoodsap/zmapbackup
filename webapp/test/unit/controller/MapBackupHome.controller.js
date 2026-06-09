/*global QUnit*/

sap.ui.define([
	"zmapbackup/controller/MapBackupHome.controller"
], function (Controller) {
	"use strict";

	QUnit.module("MapBackupHome Controller");

	QUnit.test("I should test the MapBackupHome controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
